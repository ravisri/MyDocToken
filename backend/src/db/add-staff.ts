/**
 * Gives someone a role at a clinic, or changes it. Used until owners can do this in the app (O7).
 * The person must have signed in once.
 * npm run staff:add -- <email> <clinic ID> <RECEPTIONIST, DOCTOR or OWNER>
 */
import { asc, eq, sql } from "drizzle-orm"
import { z } from "zod"
import { closeDatabase, db } from "./client.js"
import { clinicMembers, clinicRoleEnum, clinics, users } from "./schema.js"

const USAGE = `Use: npm run staff:add -- <email> <clinic ID> <${clinicRoleEnum.enumValues.join(" | ")}>`

async function addStaff([email = "", clinicId = "", roleText = ""]: string[]): Promise<string> {
  const role = z.enum(clinicRoleEnum.enumValues).safeParse(roleText.toUpperCase())
  if (!email || !clinicId || !role.success) throw new Error(USAGE)

  const [clinic] = z.uuid().safeParse(clinicId).success
    ? await db.select().from(clinics).where(eq(clinics.id, clinicId))
    : []
  if (!clinic) throw new Error(`No clinic has this ID. Clinics:\n${await listClinics()}`)

  const people = await db
    .select()
    .from(users)
    .where(eq(sql`lower(${users.email})`, email.toLowerCase()))
  const [user] = people
  if (!user) throw new Error(`${email} has no account. They must sign in once first`)
  // An address can move to another Google account, and the old account keeps it here.
  if (people.length > 1) throw new Error(`${email} belongs to ${people.length} accounts`)

  await db
    .insert(clinicMembers)
    .values({ clinicId, userId: user.id, role: role.data })
    .onConflictDoUpdate({
      target: [clinicMembers.userId, clinicMembers.clinicId],
      set: { role: role.data },
    })
  return `${user.name} is now ${role.data} at ${clinic.name}`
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
