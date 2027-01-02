import { and, asc, desc, eq, inArray, isNull, or } from "drizzle-orm"
import type { AdminClinicStatus } from "../../../../shared/admin-clinics.js"
import { findProfileProblems, type ClinicProfile } from "../../../../shared/clinic-profile.js"
import type {
  BlockReason,
  ClinicReviewResponse,
  SentBackReason,
} from "../../../../shared/clinic-review.js"
import { env } from "../../config/env.js"
import { db } from "../../db/client.js"
import {
  bookings,
  clinicCertificates,
  clinicDrafts,
  clinicMembers,
  clinicReviews,
  clinics,
  doctors,
  schedules,
  sessions,
} from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"
import { getIndiaNow } from "../../lib/india-time.js"
import { canStillUndo } from "../../lib/undo.js"
import type { Transaction } from "../bookings/bookings.service.js"
import {
  toClinicDraft,
  toClinicProfile,
  type DraftRow,
} from "../clinic-drafts/clinic-drafts.service.js"
import { makeSessions } from "../schedules/make-sessions.js"

const PDF_TYPE = "application/pdf"

/**
 * Where a draft stands for our admin. null for one that its owner has not sent: it is private to
 * them, so no admin page may show it.
 */
export function getDraftStatus(
  draft: Pick<DraftRow, "clinicId" | "blockedAt" | "sentAt" | "sentBackReason">
): AdminClinicStatus | null {
  if (draft.clinicId !== null) return "VERIFIED"
  if (draft.blockedAt !== null) return "BLOCKED"
  if (draft.sentAt !== null) return "TO_CHECK"
  return draft.sentBackReason !== null ? "DRAFT" : null
}

/** A3. The ID is of the clinic, or of its owner: both open the same page. */
export async function getClinicReview(id: string): Promise<ClinicReviewResponse> {
  const [row] = await db
    .select({
      draft: clinicDrafts,
      certificateName: clinicCertificates.name,
      certificateType: clinicCertificates.type,
      verifiedAt: clinics.verifiedAt,
    })
    .from(clinicDrafts)
    .leftJoin(clinicCertificates, eq(clinicCertificates.userId, clinicDrafts.userId))
    .leftJoin(clinics, eq(clinics.id, clinicDrafts.clinicId))
    .where(isDraft(id))
  if (!row) return getClinicWithoutDraft(id)

  const { draft, certificateName, certificateType, verifiedAt } = row
  const status = getDraftStatus(draft)
  if (!status) throw clinicNotFound()
  const { name, address, area, city, location, doctorName } = toClinicDraft(draft)
  const profile = toClinicProfile(draft)
  const since = verifiedAt ?? draft.blockedAt ?? draft.sentAt ?? draft.sentBackAt

  return {
    status,
    since: since?.toISOString() ?? null,
    sentAt: draft.sentAt?.toISOString() ?? null,
    sentBackReason: draft.sentBackReason,
    blockedReason: draft.blockedReason,
    name,
    address,
    area,
    city,
    location,
    phone: profile?.phone || null,
    doctors: [
      {
        name: withTitle(doctorName),
        specialization: draft.specialization,
        registrationNumber: profile?.registrationNumber || null,
        medicalCouncil: profile?.medicalCouncil ?? null,
        fee: draft.fee,
      },
    ],
    timings: profile && {
      weekdays: profile.weekdays,
      morning: profile.morning,
      evening: profile.evening,
    },
    paymentMode: profile?.paymentMode ?? null,
    // The draft keeps a typed ID when the owner changes to "at the clinic".
    upiId: profile?.paymentMode === "UPI" ? profile.upiId || null : null,
    certificate:
      certificateName !== null ? { name: certificateName, isPdf: certificateType === PDF_TYPE } : null,
    serverDate: getIndiaNow().date,
  }
}

/** Added by a command or the seed, so nobody filled in O1 and O2. */
async function getClinicWithoutDraft(id: string): Promise<ClinicReviewResponse> {
  const [[clinic], clinicDoctors] = await Promise.all([
    db.select().from(clinics).where(eq(clinics.id, id)),
    db
      .select({
        name: doctors.name,
        specialization: doctors.specialization,
        registrationNumber: doctors.registrationNumber,
        medicalCouncil: doctors.medicalCouncil,
        fee: doctors.fee,
      })
      .from(doctors)
      .where(eq(doctors.clinicId, id))
      .orderBy(asc(doctors.name), asc(doctors.id)),
  ])
  if (!clinic?.verifiedAt) throw clinicNotFound()
  const { name, address, area, city, latitude, longitude, phone, paymentMode, upiId } = clinic
  return {
    status: "VERIFIED",
    since: clinic.verifiedAt.toISOString(),
    sentAt: null,
    sentBackReason: null,
    blockedReason: null,
    name,
    address,
    area,
    city,
    location: { latitude, longitude },
    phone,
    doctors: clinicDoctors,
    timings: null,
    paymentMode,
    upiId: paymentMode === "UPI" ? upiId : null,
    certificate: null,
    serverDate: getIndiaNow().date,
  }
}

export async function getCertificate(id: string): Promise<{ type: string; data: Buffer }> {
  const [row] = await db
    .select({
      draft: clinicDrafts,
      type: clinicCertificates.type,
      data: clinicCertificates.data,
    })
    .from(clinicDrafts)
    .innerJoin(clinicCertificates, eq(clinicCertificates.userId, clinicDrafts.userId))
    .where(isDraft(id))
  if (!row || !getDraftStatus(row.draft)) throw clinicNotFound()
  return { type: row.type, data: row.data }
}

/** Turns the draft into a clinic that patients can find and book. */
export async function verifyClinic(adminId: string, id: string, sentAt: Date): Promise<void> {
  await db.transaction(async (tx) => {
    const draft = await lockSentDraft(tx, id, sentAt)
    const { profile, location } = await checkComplete(tx, draft)
    const now = new Date()

    const [clinic] = await tx
      .insert(clinics)
      .values({
        name: draft.name,
        address: draft.address,
        area: draft.area,
        city: draft.city,
        ...location,
        paymentMode: profile.paymentMode,
        upiId: profile.paymentMode === "UPI" ? profile.upiId : null,
        phone: profile.phone,
        verifiedAt: now,
      })
      .returning({ id: clinics.id })
    if (!clinic) throw new AppError(500, "INTERNAL", "Could not save the clinic")
    const [doctor] = await tx
      .insert(doctors)
      .values({
        clinicId: clinic.id,
        userId: draft.isOwnerDoctor ? draft.userId : null,
        name: withTitle(draft.doctorName),
        specialization: profile.specialization,
        fee: profile.fee,
        registrationNumber: profile.registrationNumber,
        medicalCouncil: profile.medicalCouncil,
      })
      .returning({ id: doctors.id })
    if (!doctor) throw new AppError(500, "INTERNAL", "Could not save the doctor")
    await tx
      .insert(clinicMembers)
      .values({ clinicId: clinic.id, userId: draft.userId, role: "OWNER" })

    await tx.insert(schedules).values(toSchedule(doctor.id, profile))
    await makeSessions(tx, doctor.id)

    await saveDecision(tx, draft, { clinicId: clinic.id }, now)
    await tx.insert(clinicReviews).values({
      draftUserId: draft.userId,
      decision: "VERIFIED",
      sentAt,
      adminId,
      createdAt: now,
    })
  })
}

export async function sendBackClinic(
  adminId: string,
  id: string,
  sentAt: Date,
  reason: SentBackReason
): Promise<void> {
  await db.transaction(async (tx) => {
    const draft = await lockSentDraft(tx, id, sentAt)
    const now = new Date()
    await saveDecision(tx, draft, { sentBackReason: reason, sentBackAt: now }, now)
    await tx.insert(clinicReviews).values({
      draftUserId: draft.userId,
      decision: "SENT_BACK",
      sentAt,
      sentBackReason: reason,
      adminId,
      createdAt: now,
    })
  })
}

export async function blockClinic(
  adminId: string,
  id: string,
  sentAt: Date,
  reason: BlockReason
): Promise<void> {
  await db.transaction(async (tx) => {
    const draft = await lockSentDraft(tx, id, sentAt)
    const now = new Date()
    await saveDecision(tx, draft, { blockedReason: reason, blockedAt: now }, now)
    await tx.insert(clinicReviews).values({
      draftUserId: draft.userId,
      decision: "BLOCKED",
      sentAt,
      blockedReason: reason,
      adminId,
      createdAt: now,
    })
  })
}

/** Takes back the admin's own last decision, for a few seconds. */
export async function undoDecision(adminId: string, id: string): Promise<void> {
  await db.transaction(async (tx) => {
    const draft = await lockDraft(tx, id)
    const review = await findLastReview(tx, draft.userId)
    if (
      !review ||
      review.decision === "REOPENED" ||
      review.adminId !== adminId ||
      !canStillUndo(review.createdAt) ||
      // The owner has changed it since, or sent it again.
      draft.updatedAt.getTime() !== review.createdAt.getTime()
    ) {
      throw clinicChanged("This decision can no longer be changed")
    }
    await saveDecision(tx, draft, { sentAt: review.sentAt }, new Date())
    if (draft.clinicId !== null) await removeClinic(tx, draft.clinicId)
    await tx
      .update(clinicReviews)
      .set({ undoneAt: new Date() })
      .where(eq(clinicReviews.id, review.id))
  })
}

/** A blocked clinic waits for a check again, with its old place in the list. */
export async function checkClinicAgain(adminId: string, id: string): Promise<void> {
  await db.transaction(async (tx) => {
    const draft = await lockDraft(tx, id)
    const review = await findLastReview(tx, draft.userId)
    if (draft.blockedAt === null || !review) {
      throw clinicChanged("This clinic is not blocked")
    }
    const now = new Date()
    await saveDecision(tx, draft, { sentAt: review.sentAt }, now)
    await tx.insert(clinicReviews).values({
      draftUserId: draft.userId,
      decision: "REOPENED",
      sentAt: review.sentAt,
      adminId,
      createdAt: now,
    })
  })
}

type DraftDecision = Partial<
  Pick<
    DraftRow,
    "clinicId" | "sentAt" | "sentBackReason" | "sentBackAt" | "blockedReason" | "blockedAt"
  >
>

/** Sets where the draft stands now, and empties everything about where it stood before. */
async function saveDecision(tx: Transaction, draft: DraftRow, decision: DraftDecision, now: Date) {
  await tx
    .update(clinicDrafts)
    .set({
      clinicId: null,
      sentAt: null,
      sentBackReason: null,
      sentBackAt: null,
      blockedReason: null,
      blockedAt: null,
      ...decision,
      updatedAt: now,
    })
    .where(eq(clinicDrafts.userId, draft.userId))
}

/** Only for a clinic that was verified some seconds ago: nothing else can belong to it yet. */
async function removeClinic(tx: Transaction, clinicId: string) {
  const clinicDoctors = await tx
    .select({ id: doctors.id })
    .from(doctors)
    .where(eq(doctors.clinicId, clinicId))
  const doctorIds = clinicDoctors.map((doctor) => doctor.id)
  // A booking locks its session first, so no new one can arrive while these are locked.
  const clinicSessions = await tx
    .select({ id: sessions.id })
    .from(sessions)
    .where(inArray(sessions.doctorId, doctorIds))
    .orderBy(asc(sessions.id))
    .for("update")
  const sessionIds = clinicSessions.map((session) => session.id)
  const [booking] = await tx
    .select({ id: bookings.id })
    .from(bookings)
    .where(inArray(bookings.sessionId, sessionIds))
    .limit(1)
  if (booking) throw clinicChanged("A patient has already booked at this clinic")

  await tx.delete(sessions).where(inArray(sessions.id, sessionIds))
  await tx.delete(schedules).where(inArray(schedules.doctorId, doctorIds))
  await tx.delete(doctors).where(eq(doctors.clinicId, clinicId))
  await tx.delete(clinicMembers).where(eq(clinicMembers.clinicId, clinicId))
  await tx.delete(clinics).where(eq(clinics.id, clinicId))
}

/**
 * The same rules as when the owner sent it, in case they changed since then. Only the phone
 * rule is left out: our sample clinics have a number that nobody can call.
 */
async function checkComplete(tx: Transaction, draft: DraftRow) {
  const profile = toClinicProfile(draft)
  const { location } = toClinicDraft(draft)
  const [certificate] = await tx
    .select({ name: clinicCertificates.name })
    .from(clinicCertificates)
    .where(eq(clinicCertificates.userId, draft.userId))
  const problems =
    profile &&
    findProfileProblems({
      profile,
      hasLocation: location !== null,
      hasCertificate: certificate !== undefined,
    }).filter((problem) => problem !== "phone")
  if (!profile || !location || problems?.length !== 0) {
    throw new AppError(422, "VALIDATION", "The profile is not complete")
  }
  const { specialization, fee } = profile
  // findProfileProblems() has checked both. TypeScript cannot know that.
  if (specialization === null || fee === null) {
    throw new AppError(422, "VALIDATION", "The profile is not complete")
  }
  if (profile.paymentMode === "UPI" && !env.UPI_BOOKING_ENABLED) {
    throw new AppError(409, "UPI_NOT_READY", "Patients cannot pay by UPI yet")
  }
  return { profile: { ...profile, specialization, fee }, location }
}

function toSchedule(
  doctorId: string,
  { weekdays, morning, evening }: ClinicProfile
): (typeof schedules.$inferInsert)[] {
  const parts = [
    { type: "MORNING" as const, session: morning },
    { type: "EVENING" as const, session: evening },
  ]
  return weekdays.flatMap((weekday) =>
    parts.flatMap(({ type, session: { isOpen, start, end, tokens } }) =>
      isOpen && tokens
        ? [{ doctorId, weekday, type, startTime: start, endTime: end, capacity: tokens }]
        : []
    )
  )
}

/** The draft as the admin saw it, unchanged until the transaction ends. */
async function lockSentDraft(tx: Transaction, id: string, sentAt: Date): Promise<DraftRow> {
  const draft = await lockDraft(tx, id)
  if (draft.sentAt?.getTime() !== sentAt.getTime()) {
    throw clinicChanged("The owner changed this clinic, or someone else decided already")
  }
  return draft
}

async function lockDraft(tx: Transaction, id: string): Promise<DraftRow> {
  const [draft] = await tx.select().from(clinicDrafts).where(isDraft(id)).for("update")
  if (!draft) throw clinicNotFound()
  return draft
}

async function findLastReview(tx: Transaction, draftUserId: string) {
  const [review] = await tx
    .select()
    .from(clinicReviews)
    .where(and(eq(clinicReviews.draftUserId, draftUserId), isNull(clinicReviews.undoneAt)))
    .orderBy(desc(clinicReviews.createdAt))
    .limit(1)
  return review
}

function isDraft(id: string) {
  return or(eq(clinicDrafts.userId, id), eq(clinicDrafts.clinicId, id))
}

/** Drafts keep the name without its title, clinics with it. */
export function withTitle(doctorName: string) {
  return `Dr. ${doctorName}`
}

function clinicNotFound() {
  return new AppError(404, "NOT_FOUND", "This clinic does not exist")
}

function clinicChanged(message: string) {
  return new AppError(409, "CLINIC_CHANGED", message)
}
