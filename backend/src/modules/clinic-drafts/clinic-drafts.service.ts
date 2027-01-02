import { eq } from "drizzle-orm"
import type { ClinicDraft } from "../../../../shared/clinic-draft.js"
import { db } from "../../db/client.js"
import { clinicDrafts } from "../../db/schema.js"

export async function getClinicDraft(userId: string): Promise<ClinicDraft | null> {
  const [row] = await db.select().from(clinicDrafts).where(eq(clinicDrafts.userId, userId))
  return row ? toClinicDraft(row) : null
}

/** Creates the draft or replaces it, so pressing "Save" twice is safe. */
export async function saveClinicDraft(userId: string, draft: ClinicDraft): Promise<ClinicDraft> {
  const { location, ...details } = draft
  const values = {
    ...details,
    latitude: location?.latitude ?? null,
    longitude: location?.longitude ?? null,
  }
  const [row] = await db
    .insert(clinicDrafts)
    .values({ userId, ...values })
    .onConflictDoUpdate({
      target: clinicDrafts.userId,
      set: { ...values, updatedAt: new Date() },
    })
    .returning()
  if (!row) throw new Error("The clinic draft was not saved")
  return toClinicDraft(row)
}

function toClinicDraft(row: typeof clinicDrafts.$inferSelect): ClinicDraft {
  const { name, isOwnerDoctor, doctorName, address, area, city, latitude, longitude } = row
  return {
    name,
    isOwnerDoctor,
    doctorName,
    address,
    area,
    city,
    location: latitude !== null && longitude !== null ? { latitude, longitude } : null,
  }
}
