import { and, asc, desc, eq, inArray, isNotNull, ne, sql } from "drizzle-orm"
import type {
  AddWalkInRequest,
  KnownPatientsResponse,
  WalkIn,
  WalkInSessionsResponse,
} from "../../../../shared/walk-ins.js"
import { db } from "../../db/client.js"
import { bookingEvents, bookings, doctors, sessions } from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"
import { getIndiaNow } from "../../lib/india-time.js"
import { canStillUndo } from "../../lib/undo.js"
import { lockSessionOf } from "../bookings/bookings.service.js"
import {
  countSeats,
  estimateNextVisit,
  getSeatsLeft,
  getWalkInStatus,
} from "../bookings/seats.js"

const MAX_KNOWN_PATIENTS = 6
/** Enough visits to find that many different people. */
const MAX_VISITS = 100

/** Today's sessions, with the token that the next person gets. */
export async function getWalkInSessions(clinicId: string): Promise<WalkInSessionsResponse> {
  const now = getIndiaNow()
  const rows = await db
    .select({ session: sessions, doctorName: doctors.name, fee: doctors.fee })
    .from(sessions)
    .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
    .where(and(eq(doctors.clinicId, clinicId), eq(sessions.date, now.date)))
    // The same order as in today's queue.
    .orderBy(asc(sessions.startTime), asc(doctors.name), asc(sessions.id))
  const getCounts = await countSeats(rows.map(({ session }) => session.id))

  return {
    sessions: rows.map(({ session, doctorName, fee }) => {
      const counts = getCounts(session.id)
      return {
        id: session.id,
        doctorName,
        type: session.type,
        start: session.startTime.slice(0, 5),
        end: session.endTime.slice(0, 5),
        status: getWalkInStatus(session, counts, now),
        nextToken: counts.lastToken + 1,
        estimatedAt: estimateNextVisit(session, counts).toISOString(),
        seatsLeft: getSeatsLeft(session, counts),
        capacity: session.capacity,
        fee,
      }
    }),
  }
}

/**
 * People who had a token at this clinic with this number, each with their latest age. Only from
 * this clinic's own bookings: the reception must not see a patient's family or other clinics.
 */
export async function getKnownPatients(
  clinicId: string,
  phone: string
): Promise<KnownPatientsResponse> {
  const visits = await db
    .select({ name: bookings.patientName, age: bookings.patientAge })
    .from(bookings)
    .innerJoin(sessions, eq(sessions.id, bookings.sessionId))
    .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
    .where(
      and(
        eq(doctors.clinicId, clinicId),
        eq(bookings.patientPhone, phone),
        inArray(bookings.status, ["CONFIRMED", "COMPLETED"]),
        isNotNull(bookings.patientName),
        isNotNull(bookings.patientAge)
      )
    )
    .orderBy(desc(bookings.createdAt))
    .limit(MAX_VISITS)

  const patients = new Map<string, { name: string; age: number }>()
  for (const { name, age } of visits) {
    if (name === null || age === null) continue
    const key = name.toLowerCase()
    if (!patients.has(key)) patients.set(key, { name, age })
  }
  return { patients: [...patients.values()].slice(0, MAX_KNOWN_PATIENTS) }
}

/** Gives the next token to someone at the desk. They are here, so they are checked in at once. */
export async function addWalkIn(
  staffId: string,
  clinicId: string,
  { sessionId, name, age, phone, payment }: AddWalkInRequest
): Promise<WalkIn> {
  return db.transaction(async (tx) => {
    // Locked like in createBooking(), so online patients and walk-ins never get the same token.
    const [row] = await tx
      .select({ session: sessions, fee: doctors.fee })
      .from(sessions)
      .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
      .where(and(eq(sessions.id, sessionId), eq(doctors.clinicId, clinicId)))
      .for("update", { of: sessions })
    if (!row) throw new AppError(404, "NOT_FOUND", "This session does not exist")
    const { session, fee } = row

    // They booked online, or the desk pressed again because the first answer was lost.
    // Before the seats: the lost one may have taken the last seat.
    const [existing] = await tx
      .select({ id: bookings.id })
      .from(bookings)
      .where(
        and(
          eq(bookings.sessionId, sessionId),
          eq(bookings.status, "CONFIRMED"),
          ne(bookings.queueStatus, "DONE"),
          eq(bookings.patientPhone, phone),
          sql`lower(${bookings.patientName}) = lower(${name})`
        )
      )
      .limit(1)
    if (existing) {
      throw new AppError(409, "ALREADY_IN_QUEUE", "This patient already has a token")
    }

    const counts = (await countSeats([sessionId], tx))(sessionId)
    const status = getWalkInStatus(session, counts, getIndiaNow())
    if (status === "FULL") throw new AppError(409, "SEAT_FULL", "No tokens are left")
    if (status === "ENDED") throw new AppError(409, "SESSION_CLOSED", "This session is over")

    const isPaid = payment !== "LATER"
    const [created] = await tx
      .insert(bookings)
      .values({
        sessionId,
        tokenNumber: counts.lastToken + 1,
        status: "CONFIRMED",
        queueStatus: "CHECKED_IN",
        fee,
        estimatedAt: estimateNextVisit(session, counts),
        patientName: name,
        patientAge: age,
        patientPhone: phone,
        paidAt: isPaid ? new Date() : null,
        paidWith: isPaid ? payment : null,
      })
      .returning()
    if (!created) throw new Error("The walk-in was not saved")
    // Keeps who added them, for the history on R4.
    await tx.insert(bookingEvents).values({
      bookingId: created.id,
      fromStatus: "NOT_ARRIVED",
      toStatus: "CHECKED_IN",
      fromTurnsToWait: 0,
      staffId,
    })
    return {
      bookingId: created.id,
      token: created.tokenNumber,
      name,
      estimatedAt: created.estimatedAt.toISOString(),
      fee,
      payment,
    }
  })
}

/** Takes back a token given a moment ago. The seat is free again, but its number is not reused. */
export async function undoWalkIn(clinicId: string, bookingId: string): Promise<void> {
  await db.transaction(async (tx) => {
    const { booking, clinic } = await lockSessionOf(tx, bookingId)
    if (clinic.id !== clinicId || booking.userId !== null) {
      throw new AppError(404, "NOT_FOUND", "This walk-in does not exist")
    }
    // The answer of the first try was lost.
    if (booking.status === "CANCELLED") return
    if (
      booking.status !== "CONFIRMED" ||
      booking.queueStatus !== "CHECKED_IN" ||
      !canStillUndo(booking.createdAt)
    ) {
      throw new AppError(409, "QUEUE_CHANGED", "This token can no longer be taken back")
    }
    await tx
      .update(bookings)
      // The money goes back to the patient at the desk.
      .set({ status: "CANCELLED", paidAt: null, paidWith: null })
      .where(eq(bookings.id, bookingId))
  })
}
