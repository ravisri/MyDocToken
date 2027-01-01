import { and, asc, eq } from "drizzle-orm"
import type { SavePatientRequest } from "../../../../shared/bookings.js"
import type { FamilyMember } from "../../../../shared/family.js"
import { db } from "../../db/client.js"
import { familyMembers, type User } from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"

/** The user first, then the people they added. */
export async function listFamily(user: User): Promise<FamilyMember[]> {
  const saved: FamilyMember[] = await db
    .select({
      id: familyMembers.id,
      relation: familyMembers.relation,
      name: familyMembers.name,
      age: familyMembers.age,
      phone: familyMembers.phone,
    })
    .from(familyMembers)
    .where(eq(familyMembers.userId, user.id))
    .orderBy(asc(familyMembers.createdAt))

  // Before their first booking for themselves, we know only the name from Google.
  const self = saved.find(({ relation }) => relation === "SELF") ?? {
    id: null,
    relation: "SELF",
    name: user.name,
    age: null,
    phone: null,
  }
  return [self, ...saved.filter(({ relation }) => relation !== "SELF")]
}

/**
 * Adds the person, or updates them with what the patient just checked. Returns their ID.
 * Call it with the user locked: otherwise two requests could both add the user as SELF.
 */
export async function saveFamilyMember(
  tx: Pick<typeof db, "insert" | "update">,
  userId: string,
  { familyMemberId, relation, name, age, phone }: SavePatientRequest
): Promise<string> {
  if (familyMemberId !== null || relation === "SELF") {
    const [updated] = await tx
      .update(familyMembers)
      .set({ name, age, phone })
      .where(
        and(
          eq(familyMembers.userId, userId),
          familyMemberId === null
            ? eq(familyMembers.relation, "SELF")
            : eq(familyMembers.id, familyMemberId)
        )
      )
      .returning({ id: familyMembers.id })
    if (updated) return updated.id
    if (familyMemberId !== null) {
      throw new AppError(404, "NOT_FOUND", "This person is not in your family list")
    }
  }

  const [created] = await tx
    .insert(familyMembers)
    .values({ userId, relation, name, age, phone })
    .returning({ id: familyMembers.id })
  if (!created) throw new Error("The family member was not saved")
  return created.id
}
