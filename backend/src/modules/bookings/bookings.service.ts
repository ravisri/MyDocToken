import { and, eq } from "drizzle-orm"
import type { Booking } from "../../../../shared/bookings.js"
import { db } from "../../db/client.js"
import { bookings, clinics, doctors, sessions, users } from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"
import { getIndiaNow } from "../../lib/india-time.js"
import { countSeats, estimateNextVisit, getSessionStatus } from "./seats.js"

const HOLD_MS = 10 * 60_000

/**
 * Holds the next token of a session for 10 minutes and returns the booking's ID.
 * A patient has one hold at a time: another session releases the old seat, and the same
 * session returns the same hold, so pressing "Continue" twice is safe.
 */
export async function createBooking(userId: string, sessionId: string): Promise<string> {
  return db.transaction(async (tx) => {
    // Always lock the user first and the session second, so two requests cannot block each other.
    // The user: two requests of one patient wait for each other.
    await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for("update")
    // The session: patients get their token one after another, so no two get the same one.
    const [row] = await tx
      .select({ session: sessions, fee: doctors.fee, paymentMode: clinics.paymentMode })
      .from(sessions)
      .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
      .innerJoin(clinics, eq(clinics.id, doctors.clinicId))
      .where(eq(sessions.id, sessionId))
      .for("update", { of: sessions })
    if (!row) throw new AppError(404, "NOT_FOUND", "This session does not exist")
    const { session, fee, paymentMode } = row

    const [oldHold] = await tx
      .select()
      .from(bookings)
      .where(and(eq(bookings.userId, userId), eq(bookings.status, "HELD")))
    const isOldHoldLive = oldHold !== undefined && !isExpired(oldHold)
    if (isOldHoldLive && oldHold.sessionId === sessionId) return oldHold.id

    // Batch 2 adds payment by UPI.
    if (paymentMode === "UPI") {
      throw new AppError(409, "UPI_NOT_READY", "This clinic cannot be booked online yet")
    }
    // Count only now: while this request waited for the lock, others may have taken seats.
    const counts = (await countSeats([sessionId], tx))(sessionId)
    const status = getSessionStatus(session, counts, getIndiaNow())
    if (status === "FULL") throw new AppError(409, "SEAT_FULL", "No tokens are left")
    if (status !== "OPEN") {
      throw new AppError(409, "SESSION_CLOSED", "Booking is closed for this session")
    }

    if (oldHold) {
      await tx
        .update(bookings)
        .set({ status: isOldHoldLive ? "RELEASED" : "EXPIRED" })
        .where(eq(bookings.id, oldHold.id))
    }
    const [created] = await tx
      .insert(bookings)
      .values({
        sessionId,
        userId,
        tokenNumber: counts.lastToken + 1,
        status: "HELD",
        fee,
        estimatedAt: estimateNextVisit(session, counts),
        holdExpiresAt: new Date(Date.now() + HOLD_MS),
      })
      .returning({ id: bookings.id })
    if (!created) throw new Error("The booking was not saved")
    return created.id
  })
}

/** Only the patient who booked can see it. */
export async function getBooking(userId: string, bookingId: string): Promise<Booking> {
  const [row] = await db
    .select({ booking: bookings, session: sessions, doctor: doctors, clinic: clinics })
    .from(bookings)
    .innerJoin(sessions, eq(sessions.id, bookings.sessionId))
    .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
    .innerJoin(clinics, eq(clinics.id, doctors.clinicId))
    .where(eq(bookings.id, bookingId))
  if (!row) throw new AppError(404, "NOT_FOUND", "This booking does not exist")
  const { booking, session, doctor, clinic } = row
  if (booking.userId !== userId) {
    throw new AppError(403, "FORBIDDEN", "This booking belongs to someone else")
  }

  return {
    id: booking.id,
    ref: `MDT-${booking.refNumber}`,
    status: booking.status === "HELD" && isExpired(booking) ? "EXPIRED" : booking.status,
    token: booking.tokenNumber,
    estimatedAt: booking.estimatedAt.toISOString(),
    holdExpiresAt: booking.holdExpiresAt?.toISOString() ?? null,
    serverNow: new Date().toISOString(),
    serverDate: getIndiaNow().date,
    fee: booking.fee,
    paymentMode: clinic.paymentMode,
    session: {
      id: session.id,
      date: session.date,
      type: session.type,
      start: session.startTime.slice(0, 5),
      end: session.endTime.slice(0, 5),
    },
    doctor: { id: doctor.id, name: doctor.name, specialization: doctor.specialization },
    clinic: { id: clinic.id, name: clinic.name },
  }
}

function isExpired({ holdExpiresAt }: { holdExpiresAt: Date | null }): boolean {
  return holdExpiresAt !== null && holdExpiresAt.getTime() <= Date.now()
}
