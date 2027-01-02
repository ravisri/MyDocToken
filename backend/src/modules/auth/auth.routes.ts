import { Router } from "express"
import { z } from "zod"
import type {
  GoogleSignInRequest,
  SampleAccount,
  SampleSignInRequest,
} from "../../../../shared/auth.js"
import { env } from "../../config/env.js"
import { signInWithGoogle, toCurrentUser } from "./auth.service.js"
import { findSampleUser, sampleAccounts } from "./sample-accounts.js"
import { endSession, requireUser, startSession } from "./session.js"

export const authRoutes = Router()

const googleSignInSchema: z.ZodType<GoogleSignInRequest> = z.object({
  code: z.string().min(1),
})

authRoutes.post("/auth/google", async (req, res) => {
  const { code } = googleSignInSchema.parse(req.body)
  const user = await signInWithGoogle(code)
  await startSession(res, user.id)
  res.json(await toCurrentUser(user))
})

// Development only. Empty when it is off, so the sign-in page shows nothing.
authRoutes.get("/auth/sample-accounts", (_req, res) => {
  const accounts: SampleAccount[] = env.DEV_SIGN_IN_ENABLED
    ? sampleAccounts.map(({ key, label, name }) => ({ key, label, name }))
    : []
  res.json(accounts)
})

// When it is off, this route does not exist and the answer is 404.
if (env.DEV_SIGN_IN_ENABLED) {
  const sampleSignInSchema: z.ZodType<SampleSignInRequest> = z.object({
    account: z.enum(["patient", "receptionist", "doctor", "owner", "admin"]),
  })

  authRoutes.post("/auth/sample", async (req, res) => {
    const { account } = sampleSignInSchema.parse(req.body)
    const user = await findSampleUser(account)
    await startSession(res, user.id)
    res.json(await toCurrentUser(user))
  })
}

authRoutes.post("/auth/logout", async (req, res) => {
  await endSession(req, res)
  res.status(204).end()
})

authRoutes.get("/me", async (req, res) => {
  const user = await requireUser(req)
  // The answer is personal, so no browser or server in between may keep a copy.
  res.set("Cache-Control", "no-store").json(await toCurrentUser(user))
})
