import {
  and,
  asc,
  desc,
  eq,
  gt,
  gte,
  inArray,
  isNotNull,
  isNull,
  lte,
  not,
  notExists,
  or,
  sql,
  type SQL,
} from "drizzle-orm"
import { alias } from "drizzle-orm/pg-core"
import type {
  Booking,
  BookingListResponse,
  SavePatientRequest,
} from "../../../../shared/bookings.js"
import { db } from "../../db/client.js"
import {
  bookings,
  clinics,
  doctors,
  paymentProofs,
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

export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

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

/** Finds a hold that still has time left, and keeps it unchanged until the transaction ends. */
async function lockLiveHold(tx: Transaction, userId: string, bookingId: string) {
  const row = await lockBooking(tx, userId, bookingId)
  if (row.booking.status !== "HELD" || isExpired(row.booking)) {
    throw new AppError(410, "HOLD_EXPIRED", "This seat is no longer held")
  }
  return row
}

/**
 * Finds a booking of this patient, and keeps it unchanged until the transaction ends.
 * Locks the user first and the session second, like createBooking(). The session too: otherwise
 * a hold that ends at this moment could be confirmed while its seat is given to someone else.
 */
export async function lockBooking(tx: Transaction, userId: string, bookingId: string) {
  await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for("update")
  const row = await lockSessionOf(tx, bookingId)
  checkOwner(row.booking, userId)
  return row
}

/**
 * Locks the session of a booking, and only then reads the booking: while this request waited,
 * the patient or the clinic may have changed it. Use it before every change to a booking.
 */
export async function lockSessionOf(tx: Transaction, bookingId: string) {
  const [row] = await tx
    .select({ session: sessions, clinic: clinics })
    .from(bookings)
    .innerJoin(sessions, eq(sessions.id, bookings.sessionId))
    .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
    .innerJoin(clinics, eq(clinics.id, doctors.clinicId))
    .where(eq(bookings.id, bookingId))
    .for("update", { of: sessions })
  const [booking] = await tx.select().from(bookings).where(eq(bookings.id, bookingId))
  if (!row || !booking) throw new AppError(404, "NOT_FOUND", "This booking does not exist")
  // While this request waited, the booking moved to a session that is not locked.
  if (booking.sessionId !== row.session.id) {
    throw new AppError(409, "BOOKING_CHANGED", "This booking has just moved")
  }
  return { ...row, booking }
}

/** Only the patient who booked can see it. */
export async function getBooking(userId: string, bookingId: string): Promise<Booking> {
  const [row] = await selectBookings().where(eq(bookings.id, bookingId))
  if (!row) throw new AppError(404, "NOT_FOUND", "This booking does not exist")
  checkOwner(row.booking, userId)
  return toBooking(row)
}

/** What Home shows: the confirmed bookings, and the payments that did not give a token yet. */
export async function getUpcomingBookings(userId: string): Promise<BookingListResponse> {
  const [confirmed, payments] = await Promise.all([
    findUpcoming(userId, eq(bookings.status, "CONFIRMED")),
    findUpcoming(
      userId,
      or(
        inArray(bookings.status, ["PAYMENT_PENDING", "PAYMENT_REJECTED"]),
        // Paid too late, and no seat was free. Or rejected twice.
        and(inArray(bookings.status, ["EXPIRED", "RELEASED"]), isNotNull(latestProof.utr)),
        and(isUnpaidAndOver(), not(hasEnded()), isLastTry(userId))
      )
    ),
  ])
  return { bookings: confirmed, payments }
}

/**
 * Bookings from today on, the next visit first. A session that ended today comes last but
 * stays in the list, because doctors often finish late.
 */
async function findUpcoming(userId: string, condition: SQL | undefined): Promise<Booking[]> {
  const rows = await selectBookings()
    .where(and(eq(bookings.userId, userId), gte(sessions.date, getIndiaNow().date), condition))
    .orderBy(
      // Last, so the limit never hides a payment that the clinic has.
      asc(isUnpaidAndOver()),
      asc(hasEnded()),
      asc(sessions.date),
      asc(sessions.startTime),
      asc(bookings.tokenNumber)
    )
    .limit(MAX_UPCOMING)
  return rows.map(toBooking)
}

/** For a session from today on: it is over. */
function hasEnded(): SQL {
  const now = getIndiaNow()
  return sql`(${sessions.date} = ${now.date} and ${sessions.endTime} <= ${now.time})`
}

/**
 * The time ended while the patient was paying, and no proof came. They may have paid after all.
 * The same rule as hasPaymentStatus() in the frontend.
 */
function isUnpaidAndOver(): SQL {
  return sql`(${and(
    or(
      eq(bookings.status, "EXPIRED"),
      and(eq(bookings.status, "HELD"), lte(bookings.holdExpiresAt, new Date()))
    ),
    eq(clinics.paymentMode, "UPI"),
    isNotNull(bookings.patientName),
    isNull(latestProof.utr)
  )})`
}

/** The patient did not come as far as paying again for the same session. */
function isLastTry(userId: string): SQL {
  const later = alias(bookings, "later")
  return notExists(
    db
      .select({ id: later.id })
      .from(later)
      .where(
        and(
          eq(later.userId, userId),
          eq(later.sessionId, bookings.sessionId),
          gt(later.tokenNumber, bookings.tokenNumber),
          isNotNull(later.patientName)
        )
      )
  )
}

/** A patient can send a proof twice, and only the last one counts. */
const latestProof = db
  .select({
    utr: paymentProofs.utr,
    createdAt: paymentProofs.createdAt,
    rejection: paymentProofs.rejection,
  })
  .from(paymentProofs)
  .where(eq(paymentProofs.bookingId, bookings.id))
  .orderBy(desc(paymentProofs.createdAt))
  .limit(1)
  .as("latest_proof")

/** Bookings with everything that toBooking() needs. */
function selectBookings() {
  return db
    .select({
      booking: bookings,
      session: sessions,
      doctor: doctors,
      clinic: clinics,
      proof: {
        utr: latestProof.utr,
        createdAt: latestProof.createdAt,
        rejection: latestProof.rejection,
      },
    })
    .from(bookings)
    .innerJoin(sessions, eq(sessions.id, bookings.sessionId))
    .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
    .innerJoin(clinics, eq(clinics.id, doctors.clinicId))
    .leftJoinLateral(latestProof, sql`true`)
}

type BookingDetails = Awaited<ReturnType<typeof selectBookings>>[number]

/** For people to read out, like "MDT-2231". */
export function formatRef(refNumber: number): string {
  return `MDT-${refNumber}`
}

/** What the patient may see. After the hold, the problem and note are for the clinic only. */
function toBooking({ booking, session, doctor, clinic, proof }: BookingDetails): Booking {
  const patient = getPatient(booking)
  // The patient has given their details, and can still change them or pay.
  const isEditable = patient !== null && booking.status === "HELD" && !isExpired(booking)
  return {
    id: booking.id,
    ref: formatRef(booking.refNumber),
    status: getStatus(booking),
    token: booking.tokenNumber,
    estimatedAt: booking.estimatedAt.toISOString(),
    holdExpiresAt: booking.holdExpiresAt?.toISOString() ?? null,
    canExtend: booking.status === "HELD" && !isExpired(booking) && !booking.holdExtendedAt,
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
      phone: clinic.phone,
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
    payment:
      proof?.utr != null && proof.createdAt !== null
        ? { utr: proof.utr, sentAt: proof.createdAt.toISOString(), rejection: proof.rejection }
        : null,
  }
}

/** Nothing runs when a time limit ends, so the saved status can be behind. */
function getStatus(booking: BookingRow): Booking["status"] {
  if (booking.status === "HELD" && isExpired(booking)) return "EXPIRED"
  // The second try did not come in time.
  if (booking.status === "PAYMENT_REJECTED" && isExpired(booking)) return "RELEASED"
  return booking.status
}

export function getPatient({ patientName, patientAge, patientPhone }: BookingRow): Booking["patient"] {
  if (patientName === null || patientAge === null || patientPhone === null) return null
  return { name: patientName, age: patientAge, phone: patientPhone }
}

export function checkOwner(booking: BookingRow, userId: string): void {
  if (booking.userId !== userId) {
    throw new AppError(403, "FORBIDDEN", "This booking belongs to someone else")
  }
}

/** The time of a hold or of a second try is over. Says nothing in any other status. */
export function isExpired({ holdExpiresAt }: { holdExpiresAt: Date | null }): boolean {
  return holdExpiresAt !== null && holdExpiresAt.getTime() <= Date.now()
}
