import { and, asc, eq } from "drizzle-orm"
import type { Request } from "express"
import type { ClinicRole, CurrentUser } from "../../../../shared/auth.js"
import { db } from "../../db/client.js"
import { clinicMembers, clinics, type User } from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"
import { requireUser } from "../auth/session.js"

/**
 * Returns the signed-in user if they have one of these roles at this clinic.
 * Use it as the first line of any route under /clinics/:clinicId, like requireUser().
 */
export async function requireClinicRole(
  req: Request,
  clinicId: string,
  roles: ClinicRole[]
): Promise<User> {
  const user = await requireUser(req)
  const [member] = await db
    .select({ role: clinicMembers.role })
    .from(clinicMembers)
    .where(and(eq(clinicMembers.userId, user.id), eq(clinicMembers.clinicId, clinicId)))
  if (!member || !roles.includes(member.role)) {
    throw new AppError(403, "FORBIDDEN", "You cannot do this at this clinic")
  }
  return user
}

/** The clinics where someone works. */
export function findClinicsOf(userId: string): Promise<CurrentUser["clinics"]> {
  return db
    .select({ id: clinics.id, name: clinics.name, role: clinicMembers.role })
    .from(clinicMembers)
    .innerJoin(clinics, eq(clinics.id, clinicMembers.clinicId))
    .where(eq(clinicMembers.userId, userId))
    .orderBy(asc(clinics.name), asc(clinics.id))
}
