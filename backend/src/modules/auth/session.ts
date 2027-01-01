import { createHash, randomBytes } from "node:crypto"
import { and, eq, gt, lt } from "drizzle-orm"
import type { CookieOptions, Request, Response } from "express"
import { db } from "../../db/client.js"
import { loginSessions, users, type User } from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"

const COOKIE_NAME = "session"
const SESSION_LENGTH_MS = 30 * 24 * 60 * 60 * 1000 // 30 days

const cookieOptions: CookieOptions = {
  httpOnly: true, // page scripts cannot read it
  secure: true, // sent only over HTTPS, or on localhost
  sameSite: "lax", // other websites cannot send requests as this user
  path: "/",
}

/** Signs this browser in: saves a session and sends the cookie. */
export async function startSession(res: Response, userId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url")
  const now = new Date()
  const expiresAt = new Date(now.getTime() + SESSION_LENGTH_MS)

  // Clear this user's old sessions here, so no separate cleanup job is needed.
  await db
    .delete(loginSessions)
    .where(and(eq(loginSessions.userId, userId), lt(loginSessions.expiresAt, now)))
  await db.insert(loginSessions).values({ tokenHash: hashToken(token), userId, expiresAt })

  res.cookie(COOKIE_NAME, token, { ...cookieOptions, expires: expiresAt })
}

/** Signs this browser out. Does nothing if it was already signed out. */
export async function endSession(req: Request, res: Response): Promise<void> {
  const token = readToken(req)
  if (token) {
    await db.delete(loginSessions).where(eq(loginSessions.tokenHash, hashToken(token)))
  }
  res.clearCookie(COOKIE_NAME, cookieOptions)
}

/**
 * Returns the signed-in user, or answers 401.
 * Use it as the first line of any route that needs sign-in:
 *   const user = await requireUser(req)
 */
export async function requireUser(req: Request): Promise<User> {
  const token = readToken(req)
  const user = token ? await findUserByToken(token) : undefined
  if (!user) throw new AppError(401, "UNAUTHENTICATED", "Please sign in")
  return user
}

async function findUserByToken(token: string): Promise<User | undefined> {
  const [row] = await db
    .select({ user: users })
    .from(loginSessions)
    .innerJoin(users, eq(users.id, loginSessions.userId))
    .where(
      and(eq(loginSessions.tokenHash, hashToken(token)), gt(loginSessions.expiresAt, new Date()))
    )
  return row?.user
}

function readToken(req: Request): string | undefined {
  const token: unknown = req.cookies[COOKIE_NAME]
  return typeof token === "string" ? token : undefined
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex")
}
