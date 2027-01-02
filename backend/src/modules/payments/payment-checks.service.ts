import { and, asc, desc, eq, inArray } from "drizzle-orm"
import type { PaymentRejection } from "../../../../shared/bookings.js"
import type { PaymentCheck, PaymentCheckListResponse } from "../../../../shared/payment-checks.js"
import { db } from "../../db/client.js"
import { bookings, doctors, paymentProofs, sessions, type Session } from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"
import { getIndiaNow, toIndiaDate } from "../../lib/india-time.js"
import { canStillUndo } from "../../lib/undo.js"
import {
  formatRef,
  isExpired,
  lockSessionOf,
  type Transaction,
} from "../bookings/bookings.service.js"
import { countSeats, getSeatsLeft } from "../bookings/seats.js"
import { readScreenshot } from "./screenshot-store.js"

const SECOND_TRY_MS = 30 * 60_000

/** The payments that wait for this clinic's answer. */
export async function getPaymentChecks(clinicId: string): Promise<PaymentCheckListResponse> {
  const rows = await db
    .select({ proof: paymentProofs, booking: bookings, session: sessions, doctor: doctors })
    .from(paymentProofs)
    .innerJoin(bookings, eq(bookings.id, paymentProofs.bookingId))
    .innerJoin(sessions, eq(sessions.id, bookings.sessionId))
    .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
    .where(and(eq(doctors.clinicId, clinicId), eq(bookings.status, "PAYMENT_PENDING")))
    .orderBy(asc(paymentProofs.createdAt))

  // A second try has two rows. Only the last one waits.
  const waiting = rows.filter(({ proof }) => proof.reviewedAt === null)
  const findSameUtr = await loadSameUtr(
    clinicId,
    waiting.map(({ proof }) => proof.utr)
  )

  return {
    checks: waiting.map(({ proof, booking, session, doctor }) => ({
      id: proof.id,
      ref: formatRef(booking.refNumber),
      token: booking.tokenNumber,
      fee: booking.fee,
      patientName: booking.patientName ?? "",
      doctorName: doctor.name,
      session: {
        date: session.date,
        type: session.type,
        start: session.startTime.slice(0, 5),
        end: session.endTime.slice(0, 5),
      },
      utr: proof.utr,
      sentAt: proof.createdAt.toISOString(),
      isSecondTry: rows.some(
        (row) => row.booking.id === booking.id && row.proof.rejection !== null
      ),
      sameUtr: findSameUtr(proof.utr, booking.id),
    })),
    serverNow: new Date().toISOString(),
    serverDate: getIndiaNow().date,
  }
}

/** Finds other bookings of this clinic that were sent with the same UTR, the latest first. */
async function loadSameUtr(
  clinicId: string,
  utrs: string[]
): Promise<(utr: string, bookingId: string) => PaymentCheck["sameUtr"]> {
  const rows =
    utrs.length === 0
      ? []
      : await db
          .select({
            utr: paymentProofs.utr,
            bookingId: bookings.id,
            refNumber: bookings.refNumber,
            token: bookings.tokenNumber,
            date: sessions.date,
          })
          .from(paymentProofs)
          .innerJoin(bookings, eq(bookings.id, paymentProofs.bookingId))
          .innerJoin(sessions, eq(sessions.id, bookings.sessionId))
          .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
          .where(and(eq(doctors.clinicId, clinicId), inArray(paymentProofs.utr, utrs)))
          .orderBy(desc(paymentProofs.createdAt))

  return (utr, bookingId) => {
    const other = rows.find((row) => row.utr === utr && row.bookingId !== bookingId)
    return other
      ? { ref: formatRef(other.refNumber), token: other.token, date: other.date }
      : null
  }
}

export async function getScreenshot(clinicId: string, proofId: string): Promise<Buffer> {
  const [row] = await db
    .select({ proof: paymentProofs })
    .from(paymentProofs)
    .innerJoin(bookings, eq(bookings.id, paymentProofs.bookingId))
    .innerJoin(sessions, eq(sessions.id, bookings.sessionId))
    .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
    .where(and(eq(paymentProofs.id, proofId), eq(doctors.clinicId, clinicId)))
  const image = row && (await readScreenshot(row.proof.screenshotStore, row.proof.screenshotKey))
  if (!image) throw new AppError(404, "NOT_FOUND", "This picture does not exist")
  return image
}

/** The money has arrived: the patient gets the token. */
export async function approvePayment(
  staffId: string,
  clinicId: string,
  proofId: string
): Promise<void> {
  await db.transaction(async (tx) => {
    const { booking } = await lockWaitingProof(tx, clinicId, proofId)
    const now = new Date()
    await tx
      .update(paymentProofs)
      .set({ reviewedAt: now, reviewedBy: staffId })
      .where(eq(paymentProofs.id, proofId))
    await tx
      .update(bookings)
      .set({ status: "CONFIRMED", paidAt: now, paidWith: "UPI" })
      .where(eq(bookings.id, booking.id))
  })
}

/** The first time, the seat is kept for a second try. After that it is free for someone else. */
export async function rejectPayment(
  staffId: string,
  clinicId: string,
  proofId: string,
  rejection: PaymentRejection
): Promise<void> {
  await db.transaction(async (tx) => {
    const { booking, session, proofs } = await lockWaitingProof(tx, clinicId, proofId)
    const isSecondTry = proofs.some((proof) => proof.rejection !== null)
    await tx
      .update(paymentProofs)
      .set({ rejection, reviewedAt: new Date(), reviewedBy: staffId })
      .where(eq(paymentProofs.id, proofId))
    await tx
      .update(bookings)
      .set(
        isSecondTry
          ? { status: "RELEASED" }
          : { status: "PAYMENT_REJECTED", holdExpiresAt: getSecondTryLimit(session) }
      )
      .where(eq(bookings.id, booking.id))
  })
}

/**
 * 30 minutes, but not past the start of the session: then the doctor needs to know who comes.
 * If it has already started, not past its end.
 */
function getSecondTryLimit({ date, startTime, endTime }: Session): Date {
  const now = Date.now()
  const start = toIndiaDate(date, startTime).getTime()
  const end = toIndiaDate(date, endTime).getTime()
  return new Date(Math.min(now + SECOND_TRY_MS, start > now ? start : end))
}

/** Takes back a decision that was made a moment ago. */
export async function undoReview(clinicId: string, proofId: string): Promise<void> {
  await db.transaction(async (tx) => {
    const { booking, session, proof, proofs } = await lockProof(tx, clinicId, proofId)
    const isLatest = proofs.at(-1)?.id === proofId
    const isRecent = proof.reviewedAt !== null && canStillUndo(proof.reviewedAt)
    const expectedStatus =
      proof.rejection === null ? ["CONFIRMED"] : ["PAYMENT_REJECTED", "RELEASED"]
    // The reception has already checked them in, or marked them as a no-show.
    const isInQueue = booking.queueStatus !== "NOT_ARRIVED"
    if (!isLatest || !isRecent || isInQueue || !expectedStatus.includes(booking.status)) {
      throw new AppError(409, "ALREADY_REVIEWED", "This decision can no longer be changed")
    }

    const lostSeat =
      booking.status === "RELEASED" ||
      (booking.status === "PAYMENT_REJECTED" && isExpired(booking))
    if (lostSeat) {
      const counts = (await countSeats([session.id], tx))(session.id)
      if (getSeatsLeft(session, counts) === 0) {
        throw new AppError(409, "SEAT_FULL", "Someone else has taken this seat")
      }
    }

    await tx
      .update(paymentProofs)
      .set({ rejection: null, reviewedAt: null, reviewedBy: null })
      .where(eq(paymentProofs.id, proofId))
    await tx
      .update(bookings)
      .set({ status: "PAYMENT_PENDING", paidAt: null, paidWith: null })
      .where(eq(bookings.id, booking.id))
  })
}

/** A proof nobody has decided about. Another colleague may have been faster. */
async function lockWaitingProof(tx: Transaction, clinicId: string, proofId: string) {
  const row = await lockProof(tx, clinicId, proofId)
  if (row.proof.reviewedAt !== null || row.booking.status !== "PAYMENT_PENDING") {
    throw new AppError(409, "ALREADY_REVIEWED", "This payment was already checked")
  }
  return row
}

/** Finds a proof of this clinic, and keeps its booking unchanged until the transaction ends. */
async function lockProof(tx: Transaction, clinicId: string, proofId: string) {
  const notFound = () => new AppError(404, "NOT_FOUND", "This payment does not exist")
  const [found] = await tx
    .select({ bookingId: paymentProofs.bookingId })
    .from(paymentProofs)
    .where(eq(paymentProofs.id, proofId))
  if (!found) throw notFound()

  const row = await lockSessionOf(tx, found.bookingId)
  if (row.clinic.id !== clinicId) throw notFound()
  // Only now, for the same reason as the booking: see lockSessionOf().
  const proofs = await tx
    .select()
    .from(paymentProofs)
    .where(eq(paymentProofs.bookingId, found.bookingId))
    .orderBy(asc(paymentProofs.createdAt))
  const proof = proofs.find(({ id }) => id === proofId)
  if (!proof) throw notFound()
  return { ...row, proof, proofs }
}
