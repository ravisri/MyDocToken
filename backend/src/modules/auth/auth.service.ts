import type { CurrentUser } from "../../../../shared/auth.js"
import { db } from "../../db/client.js"
import { users, type User } from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"
import { findClinicsOf } from "../clinics/clinic-members.js"
import { getGoogleProfile } from "./google.js"

/** Creates the user on their first sign-in. Later sign-ins refresh their name and email. */
export async function signInWithGoogle(code: string): Promise<User> {
  const { googleId, email, name } = await getGoogleProfile(code)

  const [user] = await db
    .insert(users)
    .values({ googleId, email, name })
    .onConflictDoUpdate({ target: users.googleId, set: { email, name } })
    .returning()

  if (!user) throw new AppError(500, "INTERNAL", "Could not save the user")
  return user
}

/** Picks the fields the browser may see. */
export async function toCurrentUser(user: User): Promise<CurrentUser> {
  const clinics = await findClinicsOf(user.id)
  return { id: user.id, name: user.name, email: user.email, isAdmin: user.isAdmin, clinics }
}
