import { Router } from "express"
import { z } from "zod"
import type { GoogleSignInRequest } from "../../../../shared/auth.js"
import { signInWithGoogle, toCurrentUser } from "./auth.service.js"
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

authRoutes.post("/auth/logout", async (req, res) => {
  await endSession(req, res)
  res.status(204).end()
})

authRoutes.get("/me", async (req, res) => {
  const user = await requireUser(req)
  // The answer is personal, so no browser or server in between may keep a copy.
  res.set("Cache-Control", "no-store").json(await toCurrentUser(user))
})
