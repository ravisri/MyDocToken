import { randomUUID } from "node:crypto"
import { eq } from "drizzle-orm"
import { db } from "../../db/client.js"
import { bookings, paymentProofs } from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"
import { lockLiveHold } from "../bookings/bookings.service.js"
import { toWebp } from "./screenshot-image.js"
import { screenshotStore } from "./screenshot-store.js"

/** Checked before the file is read, so nobody else can make the server work on large files. */
export async function checkCanSendProof(userId: string, bookingId: string): Promise<void> {
  await db.transaction((tx) => lockPayableHold(tx, userId, bookingId))
}

/** Saves the proof and stops the timer: the seat is kept until the clinic answers. */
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
      await lockPayableHold(tx, userId, bookingId)
      await tx.insert(paymentProofs).values({
        bookingId,
        utr,
        screenshotStore: screenshotStore.name,
        screenshotKey: key,
      })
      await tx
        .update(bookings)
        .set({ status: "PAYMENT_PENDING" })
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
 * A live hold that is ready to be paid by UPI. Does not check if UPI booking is switched on:
 * if that changed just now, this patient has already paid.
 */
async function lockPayableHold(
  tx: Parameters<typeof lockLiveHold>[0],
  userId: string,
  bookingId: string
): Promise<void> {
  const { booking, clinic } = await lockLiveHold(tx, userId, bookingId)
  if (clinic.paymentMode !== "UPI" || booking.patientName === null) {
    throw new AppError(409, "UPI_NOT_READY", "This booking is not waiting for a UPI payment")
  }
}
