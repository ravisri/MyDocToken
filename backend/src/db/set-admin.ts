/**
 * Makes someone a super admin, who checks clinics (A2), or takes it away.
 * The person must have signed in once.
 * npm run admin:add -- <email> [--remove]
 */
import { eq, sql } from "drizzle-orm"
import { closeDatabase, db } from "./client.js"
import { users } from "./schema.js"

const USAGE = "Use: npm run admin:add -- <email> [--remove]"

async function setAdmin([email = "", option, ...others]: string[]): Promise<string> {
  const isOptionValid = option === undefined || option === "--remove"
  if (!email || email.startsWith("-") || !isOptionValid || others.length > 0) throw new Error(USAGE)
  const isAdmin = option === undefined

  const people = await db
    .select({ id: users.id, name: users.name })
    .from(users)
    .where(eq(sql`lower(${users.email})`, email.toLowerCase()))
  const [user] = people
  if (!user) throw new Error(`${email} has no account. They must sign in once first`)
  // An address can move to another Google account, and the old account keeps it here.
  if (people.length > 1) throw new Error(`${email} belongs to ${people.length} accounts`)

  await db.update(users).set({ isAdmin }).where(eq(users.id, user.id))
  return `${user.name} is ${isAdmin ? "now" : "no longer"} a super admin`
}

try {
  console.log(await setAdmin(process.argv.slice(2)))
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
} finally {
  await closeDatabase()
}
