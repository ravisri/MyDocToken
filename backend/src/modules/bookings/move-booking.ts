import { asc, eq, inArray } from "drizzle-orm"
import type { MovedBooking } from "../../../../shared/clinic-bookings.js"
import {
  bookingEvents,
  bookings,
  doctors,
  sessions,
  type BookingRow,
  type Session,
} from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"
import { getIndiaNow } from "../../lib/india-time.js"
import type { Transaction } from "./bookings.service.js"
import { checkNotInQueue } from "./same-patient.js"
import { countSeats, estimateNextVisit, getSessionStatus } from "./seats.js"

type Move = {
  bookingId: string
  /** Where the booking goes. */
  sessionId: string
  staffId: string
  /** Throws when this person may not move this booking. Runs after the locks. */
  check: (booking: BookingRow, session: Session, clinicId: string) => void
}

/**
 * Moves a booking to another open session of the same doctor, with the next token there.
 * It stays the same booking: its number, link, fee and payment do not change.
 */
export async function moveBooking(
  tx: Transaction,
  { bookingId, sessionId, staffId, check }: Move
): Promise<MovedBooking> {
  const [before] = await tx
    .select({ sessionId: bookings.sessionId })
    .from(bookings)
    .where(eq(bookings.id, bookingId))
  if (!before) throw notFound()
  // Both sessions, always in the same order. Otherwise two opposite moves would wait for each other.
  const rows = await tx
    .select({ session: sessions, clinicId: doctors.clinicId })
    .from(sessions)
    .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
    .where(inArray(sessions.id, [before.sessionId, sessionId]))
    .orderBy(asc(sessions.id))
    .for("update", { of: sessions })
  // Only now: while this request waited, someone may have changed the booking.
  const [booking] = await tx.select().from(bookings).where(eq(bookings.id, bookingId))
  const from = rows.find(({ session }) => session.id === before.sessionId)
  const to = rows.find(({ session }) => session.id === sessionId)?.session
  if (!booking || !from) throw notFound()
  check(booking, from.session, from.clinicId)
  if (booking.sessionId !== before.sessionId || booking.sessionId === sessionId) {
    throw new AppError(409, "BOOKING_CHANGED", "This booking has already moved")
  }
  if (!to || to.doctorId !== from.session.doctorId) {
    throw new AppError(404, "NOT_FOUND", "This doctor has no such session")
  }

  const { patientName: name, patientPhone: phone } = booking
  if (name !== null && phone !== null) await checkNotInQueue(tx, sessionId, { name, phone })
  const counts = (await countSeats([sessionId], tx))(sessionId)
  const status = getSessionStatus(to, counts, getIndiaNow())
  if (status === "FULL") throw new AppError(409, "SEAT_FULL", "No tokens are left")
  if (status !== "OPEN") {
    throw new AppError(409, "SESSION_CLOSED", "Booking is closed for this session")
  }

  const token = counts.lastToken + 1
  await tx
    .update(bookings)
    .set({
      sessionId,
      tokenNumber: token,
      estimatedAt: estimateNextVisit(to, counts),
      queueStatus: "NOT_ARRIVED",
      turnsToWait: 0,
    })
    .where(eq(bookings.id, bookingId))
  await tx.insert(bookingEvents).values({
    bookingId,
    kind: "MOVED",
    fromStatus: booking.queueStatus,
    toStatus: "NOT_ARRIVED",
    fromTurnsToWait: booking.turnsToWait,
    fromSessionId: booking.sessionId,
    fromToken: booking.tokenNumber,
    staffId,
  })
  return { date: to.date, token }
}

function notFound() {
  return new AppError(404, "NOT_FOUND", "This booking does not exist")
}
