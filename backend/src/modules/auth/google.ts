import { OAuth2Client } from "google-auth-library"
import { env } from "../../config/env.js"
import { AppError } from "../../lib/app-error.js"

export type GoogleProfile = {
  googleId: string
  email: string
  name: string
}

// "postmessage" is the fixed value Google expects when the code came from a popup.
const googleClient = new OAuth2Client(
  env.GOOGLE_CLIENT_ID,
  env.GOOGLE_CLIENT_SECRET,
  "postmessage"
)

/** Swaps the popup's one-time code for the person's Google profile. */
export async function getGoogleProfile(code: string): Promise<GoogleProfile> {
  const idToken = await exchangeCode(code)
  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: env.GOOGLE_CLIENT_ID,
  })
  const profile = ticket.getPayload()

  if (!profile?.email || !profile.email_verified) {
    throw new AppError(401, "UNAUTHENTICATED", "Your Google account needs a verified email")
  }

  return {
    googleId: profile.sub,
    email: profile.email,
    name: profile.name ?? profile.email,
  }
}

async function exchangeCode(code: string): Promise<string> {
  try {
    const { tokens } = await googleClient.getToken(code)
    if (!tokens.id_token) throw new Error("Google sent no ID token")
    return tokens.id_token
  } catch (error) {
    if (isBadCode(error)) {
      throw new AppError(401, "UNAUTHENTICATED", "Google sign-in expired. Please try again")
    }
    // Google is down, or our client ID or secret is wrong.
    console.error("Google sign-in failed:", error instanceof Error ? error.message : error)
    throw new AppError(503, "SERVICE_UNAVAILABLE", "Google sign-in is not available right now")
  }
}

/** Google answers "invalid_grant" when a code is wrong, expired or already used. */
function isBadCode(error: unknown): boolean {
  return error instanceof Error && error.message.includes("invalid_grant")
}
