import { eq } from "drizzle-orm"
import type {
  ClinicDraft,
  ClinicDraftResponse,
  SaveClinicProfileRequest,
} from "../../../../shared/clinic-draft.js"
import { findProfileProblems, type ClinicProfile } from "../../../../shared/clinic-profile.js"
import { env } from "../../config/env.js"
import { db } from "../../db/client.js"
import { clinicCertificates, clinicDrafts } from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"
import { getIndiaNow } from "../../lib/india-time.js"
import type { Transaction } from "../bookings/bookings.service.js"
import type { CertificateFile } from "./certificate-file.js"

type DraftRow = typeof clinicDrafts.$inferSelect

export async function getClinicDraft(userId: string): Promise<ClinicDraftResponse> {
  const [row] = await db
    .select({ draft: clinicDrafts, certificateName: clinicCertificates.name })
    .from(clinicDrafts)
    .leftJoin(clinicCertificates, eq(clinicCertificates.userId, clinicDrafts.userId))
    .where(eq(clinicDrafts.userId, userId))
  return {
    draft: row ? toClinicDraft(row.draft) : null,
    profile: row ? toClinicProfile(row.draft) : null,
    certificate: row && row.certificateName !== null ? { name: row.certificateName } : null,
    sentAt: row?.draft.sentAt?.toISOString() ?? null,
    sentBackReason: row?.draft.sentBackReason ?? null,
    serverDate: getIndiaNow().date,
    canUseUpi: env.UPI_BOOKING_ENABLED,
  }
}

/** O1. Creates the draft or replaces its first part, so pressing "Save" twice is safe. */
export async function saveClinicDraft(userId: string, draft: ClinicDraft): Promise<void> {
  const { location, ...details } = draft
  const values = { ...details, ...toLocationColumns(location), ...changedNow() }
  await db
    .insert(clinicDrafts)
    .values({ userId, ...values })
    .onConflictDoUpdate({ target: clinicDrafts.userId, set: values })
}

/** O2. Saves the profile, finished or not. */
export async function saveClinicProfile(
  userId: string,
  request: SaveClinicProfileRequest
): Promise<void> {
  const saved = await db
    .update(clinicDrafts)
    .set({ ...toProfileColumns(request), ...changedNow() })
    .where(eq(clinicDrafts.userId, userId))
    .returning({ userId: clinicDrafts.userId })
  if (saved.length === 0) throw draftNotFound()
}

/** O2. Saves the profile and sends the clinic for checking, or changes nothing if a part is missing. */
export async function sendClinicDraft(
  userId: string,
  request: SaveClinicProfileRequest
): Promise<void> {
  const { profile, location } = request
  if (profile.paymentMode === "UPI" && !env.UPI_BOOKING_ENABLED) {
    throw new AppError(409, "UPI_NOT_READY", "Patients cannot pay by UPI yet")
  }
  await db.transaction(async (tx) => {
    await lockDraft(tx, userId)
    const [certificate] = await tx
      .select({ name: clinicCertificates.name })
      .from(clinicCertificates)
      .where(eq(clinicCertificates.userId, userId))
    const problems = findProfileProblems({
      profile,
      hasLocation: location !== null,
      hasCertificate: certificate !== undefined,
    })
    if (problems.length > 0) {
      const fields = Object.fromEntries(problems.map((problem) => [problem, "Missing or not valid"]))
      throw new AppError(422, "VALIDATION", "The profile is not complete", fields)
    }
    await tx
      .update(clinicDrafts)
      .set({
        ...toProfileColumns(request),
        ...changedNow(),
        sentAt: new Date(),
        sentBackReason: null,
        sentBackAt: null,
      })
      .where(eq(clinicDrafts.userId, userId))
  })
}

/** Checked before the file is read, so nobody can make the server work on files for nothing. */
export async function checkHasDraft(userId: string): Promise<void> {
  const [draft] = await db
    .select({ userId: clinicDrafts.userId })
    .from(clinicDrafts)
    .where(eq(clinicDrafts.userId, userId))
  if (!draft) throw draftNotFound()
}

/** Replaces an earlier certificate. */
export async function saveCertificate(userId: string, file: CertificateFile): Promise<void> {
  const values = { ...file, createdAt: new Date() }
  await db.transaction(async (tx) => {
    await lockDraft(tx, userId)
    await tx
      .insert(clinicCertificates)
      .values({ userId, ...values })
      .onConflictDoUpdate({ target: clinicCertificates.userId, set: values })
    await tx.update(clinicDrafts).set(changedNow()).where(eq(clinicDrafts.userId, userId))
  })
}

/** Sending and a new certificate wait for each other, so what is sent is what was checked. */
async function lockDraft(tx: Transaction, userId: string): Promise<void> {
  const [draft] = await tx
    .select({ userId: clinicDrafts.userId })
    .from(clinicDrafts)
    .where(eq(clinicDrafts.userId, userId))
    .for("update")
  if (!draft) throw draftNotFound()
}

function draftNotFound() {
  return new AppError(404, "NOT_FOUND", "There is no clinic to complete yet")
}

/**
 * A change takes a sent clinic back: our admin must never approve something they did not see.
 * Their message stays, so the owner can still read it while correcting.
 */
function changedNow() {
  return { updatedAt: new Date(), sentAt: null }
}

function toLocationColumns(location: ClinicDraft["location"]) {
  return { latitude: location?.latitude ?? null, longitude: location?.longitude ?? null }
}

function toProfileColumns({ profile, location }: SaveClinicProfileRequest) {
  const { morning, evening, ...details } = profile
  return {
    ...details,
    ...toLocationColumns(location),
    isMorningOpen: morning.isOpen,
    morningStart: morning.start,
    morningEnd: morning.end,
    morningTokens: morning.tokens,
    isEveningOpen: evening.isOpen,
    eveningStart: evening.start,
    eveningEnd: evening.end,
    eveningTokens: evening.tokens,
  }
}

/** null before the first save on O2, which fills in all of these columns together. */
function toClinicProfile(row: DraftRow): ClinicProfile | null {
  const { registrationNumber, medicalCouncil, phone, weekdays, paymentMode, upiId } = row
  const morning = toSession(row.isMorningOpen, row.morningStart, row.morningEnd, row.morningTokens)
  const evening = toSession(row.isEveningOpen, row.eveningStart, row.eveningEnd, row.eveningTokens)
  if (
    registrationNumber === null ||
    medicalCouncil === null ||
    phone === null ||
    weekdays === null ||
    morning === null ||
    evening === null ||
    paymentMode === null ||
    upiId === null
  ) {
    return null
  }
  return {
    registrationNumber,
    medicalCouncil,
    specialization: row.specialization,
    phone,
    weekdays,
    morning,
    evening,
    fee: row.fee,
    paymentMode,
    upiId,
  }
}

function toSession(
  isOpen: boolean | null,
  start: string | null,
  end: string | null,
  tokens: number | null
) {
  if (isOpen === null || start === null || end === null) return null
  return { isOpen, start: start.slice(0, 5), end: end.slice(0, 5), tokens }
}

function toClinicDraft(row: DraftRow): ClinicDraft {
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
