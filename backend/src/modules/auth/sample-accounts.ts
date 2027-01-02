import { eq } from "drizzle-orm"
import type { ClinicRole, SampleAccount, SampleAccountKey } from "../../../../shared/auth.js"
import { db } from "../../db/client.js"
import { users, type User } from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"

const userId = (n: number) => `00000000-0000-4000-8000-00000000040${n}`

/**
 * People for trying each role during development. db/seed.ts adds them, and the sign-in page
 * offers them when DEV_SIGN_IN_ENABLED is on. Patients and our admin have no
 * role at a clinic.
 */
export const sampleAccounts: (SampleAccount & { id: string; email: string; role?: ClinicRole; isAdmin?: true })[] = [
  { key: "patient", label: "Patient", id: userId(1), name: "Sample Patient", email: "patient@example.com" },
  { key: "receptionist", label: "Receptionist", id: userId(2), name: "Sample Receptionist", email: "receptionist@example.com", role: "RECEPTIONIST" },
  { key: "doctor", label: "Doctor", id: userId(3), name: "Dr. Imran Khan", email: "doctor@example.com", role: "DOCTOR" },
  { key: "owner", label: "Clinic owner", id: userId(4), name: "Sample Owner", email: "owner@example.com", role: "OWNER" },
  { key: "admin", label: "Super admin", id: userId(5), name: "Kavitha", email: "admin@example.com", isAdmin: true },
]

/** Never creates the user, so this works only where the seed has run. */
export async function findSampleUser(key: SampleAccountKey): Promise<User> {
  const account = sampleAccounts.find((sample) => sample.key === key)
  const [user] = account ? await db.select().from(users).where(eq(users.id, account.id)) : []
  if (!user) {
    throw new AppError(404, "NOT_FOUND", "No sample accounts yet. Run: npm run db:seed")
  }
  return user
}
