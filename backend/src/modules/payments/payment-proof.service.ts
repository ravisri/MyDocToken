import { randomUUID } from "node:crypto"
import { count, eq } from "drizzle-orm"
import { db } from "../../db/client.js"
import { bookings, paymentProofs } from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"
import { getIndiaNow } from "../../lib/india-time.js"
import { isExpired, lockBooking, type Transaction } from "../bookings/bookings.service.js"
import { countSeats, getSessionStatus } from "../bookings/seats.js"
import { toWebp } from "./screenshot-image.js"
import { screenshotStore } from "./screenshot-store.js"

/** One try, and one more after the clinic rejected the first. */
const MAX_PROOFS = 2

/** Checked before the file is read, so nobody else can make the server work on large files. */
export async function checkCanSendProof(userId: string, bookingId: string): Promise<void> {
  await db.transaction((tx) => lockPayableBooking(tx, userId, bookingId))
}

/**
 * Saves the proof and stops the timer: the seat is kept until the clinic answers.
 * Someone who paid after the time ended gets a seat only if one is free. Without one the booking
 * stays EXPIRED, and the proof shows the clinic that it has to give the money back.
 */
export async function savePaymentProof(
  userId: string,
  bookingId: string,
  { utr, screenshot }: { utr: string; screenshot: Buffer }
): Promise<void> {
  const image = await toWebp(screenshot)
  const key = `payment-proofs/${randomUUID()}`
  try {
    // Outside the transaction: a slow upload would make other patients of this session wait.
    await screenshotStore.save(key, image)
    await db.transaction(async (tx) => {
      // Again: the time may have ended, or another tab may have sent a proof.
      const { hasSeat } = await lockPayableBooking(tx, userId, bookingId)
      await tx.insert(paymentProofs).values({
        bookingId,
        utr,
        screenshotStore: screenshotStore.name,
        screenshotKey: key,
      })
      await tx
        .update(bookings)
        .set({ status: hasSeat ? "PAYMENT_PENDING" : "EXPIRED" })
        .where(eq(bookings.id, bookingId))
    })
  } catch (error) {
    // Also when saving failed: only the answer may be lost. The first error is the one to report.
    await screenshotStore.remove(key).catch((removeError: unknown) => {
      console.error(`Could not remove the picture ${key}:`, removeError)
    })
    throw error
  }
}

/**
 * A booking that can be paid by UPI: a live hold, one that ended before the patient could send
 * the proof, or one that the clinic rejected once. Does not check if UPI booking is switched on:
 * if that changed just now, this patient has already paid.
 */
async function lockPayableBooking(
  tx: Transaction,
  userId: string,
  bookingId: string
): Promise<{ hasSeat: boolean }> {
  const { booking, session, clinic } = await lockBooking(tx, userId, bookingId)
  if (clinic.paymentMode !== "UPI" || booking.patientName === null) {
    throw new AppError(409, "UPI_NOT_READY", "This booking is not waiting for a UPI payment")
  }

  const [proofs] = await tx
    .select({ count: count() })
    .from(paymentProofs)
    .where(eq(paymentProofs.bookingId, bookingId))
  const sentProofs = proofs?.count ?? 0

  // The seat was kept for this second try, until its time is over.
  if (booking.status === "PAYMENT_REJECTED" && !isExpired(booking) && sentProofs < MAX_PROOFS) {
    return { hasSeat: true }
  }
  if (booking.status === "HELD" && !isExpired(booking)) return { hasSeat: true }

  const hasEnded = booking.status === "HELD" || booking.status === "EXPIRED"
  if (!hasEnded || sentProofs > 0) {
    throw new AppError(410, "HOLD_EXPIRED", "No payment proof can be sent for this booking")
  }
  // The session is locked, so nobody else can take the last seat now.
  const counts = (await countSeats([session.id], tx))(session.id)
  return { hasSeat: getSessionStatus(session, counts, getIndiaNow()) === "OPEN" }
}
