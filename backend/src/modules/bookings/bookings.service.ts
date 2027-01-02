import { and, asc, eq, gte, sql } from "drizzle-orm"
import type { Booking, SavePatientRequest } from "../../../../shared/bookings.js"
import { db } from "../../db/client.js"
import {
  bookings,
  clinics,
  doctors,
  sessions,
  users,
  type BookingRow,
} from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"
import { getIndiaNow } from "../../lib/india-time.js"
import { saveFamilyMember } from "../family/family.service.js"
import { checkCanBookOnline } from "./online-booking.js"
import { countSeats, estimateNextVisit, getSessionStatus } from "./seats.js"

const HOLD_MS = 10 * 60_000
const MAX_UPCOMING = 5

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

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
      .select({ session: sessions, fee: doctors.fee, clinic: clinics })
      .from(sessions)
      .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
      .innerJoin(clinics, eq(clinics.id, doctors.clinicId))
      .where(eq(sessions.id, sessionId))
      .for("update", { of: sessions })
    if (!row) throw new AppError(404, "NOT_FOUND", "This session does not exist")
    const { session, fee, clinic } = row

    const [oldHold] = await tx
      .select()
      .from(bookings)
      .where(and(eq(bookings.userId, userId), eq(bookings.status, "HELD")))
    const isOldHoldLive = oldHold !== undefined && !isExpired(oldHold)
    if (isOldHoldLive && oldHold.sessionId === sessionId) return oldHold.id

    checkCanBookOnline(clinic)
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

/** "I need more time": 10 minutes from now, once per hold. */
export async function extendHold(userId: string, bookingId: string): Promise<void> {
  await db.transaction(async (tx) => {
    const { booking } = await lockLiveHold(tx, userId, bookingId)
    if (booking.holdExtendedAt) {
      throw new AppError(409, "EXTEND_LIMIT", "More time was already given")
    }
    const now = Date.now()
    await tx
      .update(bookings)
      .set({ holdExpiresAt: new Date(now + HOLD_MS), holdExtendedAt: new Date(now) })
      .where(eq(bookings.id, bookingId))
  })
}

/**
 * Saves who is coming. A clinic that takes the fee at the desk gets a confirmed booking at once.
 * With UPI the seat stays held: only the clinic can confirm it, after it has checked the payment.
 */
export async function savePatient(
  userId: string,
  bookingId: string,
  request: SavePatientRequest
): Promise<void> {
  await db.transaction(async (tx) => {
    const { clinic } = await lockLiveHold(tx, userId, bookingId)
    checkCanBookOnline(clinic)
    const familyMemberId = await saveFamilyMember(tx, userId, request)
    await tx
      .update(bookings)
      .set({
        status: clinic.paymentMode === "UPI" ? "HELD" : "CONFIRMED",
        familyMemberId,
        patientName: request.name,
        patientAge: request.age,
        patientPhone: request.phone,
        problems: request.problems,
        note: request.note || null,
      })
      .where(eq(bookings.id, bookingId))
  })
}

/**
 * Finds a hold that still has time left, and keeps it unchanged until the transaction ends.
 * Locks the user first and the session second, like createBooking(). The session too: otherwise
 * a hold that ends at this moment could be confirmed while its seat is given to someone else.
 */
export async function lockLiveHold(tx: Transaction, userId: string, bookingId: string) {
  await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for("update")
  const [row] = await tx
    .select({ booking: bookings, clinic: clinics })
    .from(bookings)
    .innerJoin(sessions, eq(sessions.id, bookings.sessionId))
    .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
    .innerJoin(clinics, eq(clinics.id, doctors.clinicId))
    .where(eq(bookings.id, bookingId))
    .for("update", { of: sessions })
  if (!row) throw new AppError(404, "NOT_FOUND", "This booking does not exist")
  checkOwner(row.booking, userId)
  if (row.booking.status !== "HELD" || isExpired(row.booking)) {
    throw new AppError(410, "HOLD_EXPIRED", "This seat is no longer held")
  }
  return row
}

/** Only the patient who booked can see it. */
export async function getBooking(userId: string, bookingId: string): Promise<Booking> {
  const [row] = await selectBookings().where(eq(bookings.id, bookingId))
  if (!row) throw new AppError(404, "NOT_FOUND", "This booking does not exist")
  checkOwner(row.booking, userId)
  return toBooking(row)
}

/**
 * Confirmed bookings from today on, the next visit first. A session that ended today comes
 * last but stays in the list, because doctors often finish late.
 */
export async function getUpcomingBookings(userId: string): Promise<Booking[]> {
  const now = getIndiaNow()
  const hasEnded = sql`(${sessions.date} = ${now.date} and ${sessions.endTime} <= ${now.time})`
  const rows = await selectBookings()
    .where(
      and(
        eq(bookings.userId, userId),
        eq(bookings.status, "CONFIRMED"),
        gte(sessions.date, now.date)
      )
    )
    .orderBy(asc(hasEnded), asc(sessions.date), asc(sessions.startTime), asc(bookings.tokenNumber))
    .limit(MAX_UPCOMING)
  return rows.map(toBooking)
}

/** Bookings with everything that toBooking() needs. */
function selectBookings() {
  return db
    .select({ booking: bookings, session: sessions, doctor: doctors, clinic: clinics })
    .from(bookings)
    .innerJoin(sessions, eq(sessions.id, bookings.sessionId))
    .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
    .innerJoin(clinics, eq(clinics.id, doctors.clinicId))
}

type BookingDetails = Awaited<ReturnType<typeof selectBookings>>[number]

/** What the patient may see. After the hold, the problem and note are for the clinic only. */
function toBooking({ booking, session, doctor, clinic }: BookingDetails): Booking {
  const patient = getPatient(booking)
  // The patient has given their details, and can still change them or pay.
  const isEditable = patient !== null && booking.status === "HELD" && !isExpired(booking)
  return {
    id: booking.id,
    ref: `MDT-${booking.refNumber}`,
    status: booking.status === "HELD" && isExpired(booking) ? "EXPIRED" : booking.status,
    token: booking.tokenNumber,
    estimatedAt: booking.estimatedAt.toISOString(),
    holdExpiresAt: booking.holdExpiresAt?.toISOString() ?? null,
    canExtend: booking.status === "HELD" && !booking.holdExtendedAt,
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
    clinic: {
      id: clinic.id,
      name: clinic.name,
      address: clinic.address,
      area: clinic.area,
      city: clinic.city,
      latitude: clinic.latitude,
      longitude: clinic.longitude,
    },
    patient,
    patientForm: isEditable
      ? {
          familyMemberId: booking.familyMemberId,
          problems: booking.problems,
          note: booking.note ?? "",
        }
      : null,
    upi:
      isEditable && clinic.paymentMode === "UPI" && clinic.upiId !== null
        ? { id: clinic.upiId, payeeName: clinic.name }
        : null,
  }
}

function getPatient({ patientName, patientAge, patientPhone }: BookingRow): Booking["patient"] {
  if (patientName === null || patientAge === null || patientPhone === null) return null
  return { name: patientName, age: patientAge, phone: patientPhone }
}

function checkOwner(booking: BookingRow, userId: string): void {
  if (booking.userId !== userId) {
    throw new AppError(403, "FORBIDDEN", "This booking belongs to someone else")
  }
}

function isExpired({ holdExpiresAt }: { holdExpiresAt: Date | null }): boolean {
  return holdExpiresAt !== null && holdExpiresAt.getTime() <= Date.now()
}
