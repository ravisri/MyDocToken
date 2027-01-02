import { and, asc, eq } from "drizzle-orm"
import type { Request } from "express"
import type { ClinicRole, CurrentUser } from "../../../../shared/auth.js"
import { db } from "../../db/client.js"
import { clinicMembers, clinics, doctors, type User } from "../../db/schema.js"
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

/** Someone who works as a doctor: their account, and the doctor it is linked to. */
export type SignedInDoctor = { userId: string; doctorId: string }

/** The signed-in doctor. Doctors work only with their own sessions, not with the whole clinic. */
export async function requireDoctor(req: Request, clinicId: string): Promise<SignedInDoctor> {
  const user = await requireClinicRole(req, clinicId, ["DOCTOR"])
  const [doctor] = await db
    .select({ id: doctors.id })
    .from(doctors)
    .where(and(eq(doctors.userId, user.id), eq(doctors.clinicId, clinicId)))
  if (!doctor) {
    throw new AppError(409, "DOCTOR_NOT_LINKED", "This account is not linked to a doctor yet")
  }
  return { userId: user.id, doctorId: doctor.id }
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
