import type { Request } from "express"
import type { User } from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"
import { requireUser } from "../auth/session.js"

/**
 * Returns the signed-in user if they are our super admin.
 * Use it as the first line of any route under /admin, like requireUser().
 */
export async function requireAdmin(req: Request): Promise<User> {
  const user = await requireUser(req)
  if (!user.isAdmin) throw new AppError(403, "FORBIDDEN", "Only an admin can do this")
  return user
}
