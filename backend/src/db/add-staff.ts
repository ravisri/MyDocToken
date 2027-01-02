/**
 * Gives someone a role at a clinic, or changes it. Used until owners can do this in the app (O7).
 * The person must have signed in once.
 * npm run staff:add -- <email> <clinic ID> <RECEPTIONIST, DOCTOR or OWNER> [doctor ID]
 * A doctor also needs the doctor ID, to see their own queue (D1).
 */
import { and, asc, eq, ne, sql } from "drizzle-orm"
import { z } from "zod"
import { closeDatabase, db } from "./client.js"
import { clinicMembers, clinicRoleEnum, clinics, doctors, users } from "./schema.js"

const USAGE = `Use: npm run staff:add -- <email> <clinic ID> <${clinicRoleEnum.enumValues.join(" | ")}> [doctor ID]`

async function addStaff([
  email = "",
  clinicId = "",
  roleText = "",
  doctorId = "",
]: string[]): Promise<string> {
  const role = z.enum(clinicRoleEnum.enumValues).safeParse(roleText.toUpperCase())
  if (!email || !clinicId || !role.success) throw new Error(USAGE)
  if (doctorId && role.data !== "DOCTOR") throw new Error("Only a DOCTOR has a doctor ID")

  const [clinic] = z.uuid().safeParse(clinicId).success
    ? await db.select().from(clinics).where(eq(clinics.id, clinicId))
    : []
  if (!clinic) throw new Error(`No clinic has this ID. Clinics:\n${await listClinics()}`)

  const clinicDoctors = await db
    .select()
    .from(doctors)
    .where(eq(doctors.clinicId, clinicId))
    .orderBy(asc(doctors.name))
  const doctor = clinicDoctors.find(({ id }) => id === doctorId)
  if (role.data === "DOCTOR" && !doctor) {
    const list = clinicDoctors.map(({ id, name }) => `  ${id}  ${name}`).join("\n")
    throw new Error(`A DOCTOR needs a doctor ID of this clinic. Doctors:\n${list}`)
  }

  const people = await db
    .select()
    .from(users)
    .where(eq(sql`lower(${users.email})`, email.toLowerCase()))
  const [user] = people
  if (!user) throw new Error(`${email} has no account. They must sign in once first`)
  // An address can move to another Google account, and the old account keeps it here.
  if (people.length > 1) throw new Error(`${email} belongs to ${people.length} accounts`)

  await db.transaction(async (tx) => {
    await tx
      .insert(clinicMembers)
      .values({ clinicId, userId: user.id, role: role.data })
      .onConflictDoUpdate({
        target: [clinicMembers.userId, clinicMembers.clinicId],
        set: { role: role.data },
      })
    // One doctor per account: also ends the link when the role or the doctor changes.
    await tx
      .update(doctors)
      .set({ userId: null })
      .where(
        and(
          eq(doctors.clinicId, clinicId),
          eq(doctors.userId, user.id),
          doctor && ne(doctors.id, doctor.id)
        )
      )
    if (doctor) {
      await tx.update(doctors).set({ userId: user.id }).where(eq(doctors.id, doctor.id))
    }
  })
  const as = doctor ? ` (${doctor.name})` : ""
  return `${user.name} is now ${role.data}${as} at ${clinic.name}`
}

async function listClinics(): Promise<string> {
  const rows = await db.select().from(clinics).orderBy(asc(clinics.name))
  return rows.map(({ id, name, area }) => `  ${id}  ${name}, ${area}`).join("\n")
}

try {
  console.log(await addStaff(process.argv.slice(2)))
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
} finally {
  await closeDatabase()
}
