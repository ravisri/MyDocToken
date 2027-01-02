import { and, asc, desc, eq, isNotNull, isNull } from "drizzle-orm"
import type {
  BookingHistoryItem,
  ClinicBooking,
  EditPatientRequest,
  MovedBooking,
  PaymentMethod,
  UndoBookingRequest,
} from "../../../../shared/clinic-bookings.js"
import { db } from "../../db/client.js"
import {
  bookingEvents,
  bookings,
  doctors,
  paymentProofs,
  sessions,
  users,
  type BookingRow,
  type Session,
} from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"
import { getIndiaNow } from "../../lib/india-time.js"
import { canStillUndo } from "../../lib/undo.js"
import {
  formatRef,
  getPatient,
  lockSessionOf,
  type Transaction,
} from "../bookings/bookings.service.js"
import { moveBooking } from "../bookings/move-booking.js"
import { checkNotInQueue } from "../bookings/same-patient.js"
import { countSeats, getSeatsLeft } from "../bookings/seats.js"
import { getCallingOrder } from "../queue/queue-order.js"

/** One booking as the reception sees it. */
export async function getClinicBooking(
  clinicId: string,
  bookingId: string
): Promise<ClinicBooking> {
  const [row] = await db
    .select({ booking: bookings, session: sessions, doctorName: doctors.name })
    .from(bookings)
    .innerJoin(sessions, eq(sessions.id, bookings.sessionId))
    .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
    .where(and(eq(bookings.id, bookingId), eq(doctors.clinicId, clinicId)))
  if (!row) throw notFound()
  const { booking, session, doctorName } = row
  const status = getVisibleStatus(booking)

  const [callsBefore, history] = await Promise.all([
    countCallsBefore(booking, session),
    getHistory(booking),
  ])
  return {
    id: booking.id,
    ref: formatRef(booking.refNumber),
    status,
    token: booking.tokenNumber,
    queueStatus: booking.queueStatus,
    callsBefore,
    estimatedAt: booking.estimatedAt.toISOString(),
    isWalkIn: booking.userId === null,
    fee: booking.fee,
    paid:
      booking.paidAt && booking.paidWith
        ? { at: booking.paidAt.toISOString(), with: booking.paidWith }
        : null,
    patient: {
      name: booking.patientName,
      age: booking.patientAge,
      phone: booking.patientPhone,
    },
    problems: booking.problems,
    doctorId: session.doctorId,
    doctorName,
    session: {
      id: session.id,
      date: session.date,
      type: session.type,
      start: session.startTime.slice(0, 5),
      end: session.endTime.slice(0, 5),
    },
    history,
    canEdit: canEdit(booking, session),
    canCancel: canCancel(booking, session),
    // The same rule: both take the patient out of this queue.
    canMove: canCancel(booking, session),
    serverDate: getIndiaNow().date,
  }
}

/** The fee arrived at the desk. Also after the visit, because some people pay on the way out. */
export async function markPaid(
  staffId: string,
  clinicId: string,
  bookingId: string,
  paidWith: PaymentMethod
): Promise<void> {
  await db.transaction(async (tx) => {
    const { booking } = await lockClinicBooking(tx, clinicId, bookingId)
    if (booking.status === "CANCELLED" || booking.paidAt) throw bookingChanged()
    await tx
      .update(bookings)
      .set({ paidAt: new Date(), paidWith })
      .where(eq(bookings.id, bookingId))
    await addEvent(tx, booking, "PAID", staffId)
  })
}

/** Corrects this booking only. The people that the patient saved in their account stay the same. */
export async function editPatient(
  staffId: string,
  clinicId: string,
  bookingId: string,
  { name, age, phone }: EditPatientRequest
): Promise<void> {
  await db.transaction(async (tx) => {
    const { booking, session } = await lockClinicBooking(tx, clinicId, bookingId)
    if (!canEdit(booking, session)) throw bookingChanged()
    const isSame =
      booking.patientName === name &&
      booking.patientAge === age &&
      booking.patientPhone === phone
    // Nothing for the history.
    if (isSame) return
    await checkNotInQueue(tx, session.id, { name, phone }, bookingId)
    await tx
      .update(bookings)
      .set({ patientName: name, patientAge: age, patientPhone: phone })
      .where(eq(bookings.id, bookingId))
    await addEvent(tx, booking, "EDITED", staffId)
  })
}

/**
 * Frees the seat, but never the number. What was paid stays saved: the clinic has to give it
 * back, and the refunds page (R5) needs to know.
 */
export async function cancelBooking(
  staffId: string,
  clinicId: string,
  bookingId: string
): Promise<void> {
  await db.transaction(async (tx) => {
    const { booking, session } = await lockClinicBooking(tx, clinicId, bookingId)
    if (!canCancel(booking, session)) throw bookingChanged()
    await tx.update(bookings).set({ status: "CANCELLED" }).where(eq(bookings.id, bookingId))
    await addEvent(tx, booking, "CANCELLED", staffId)
  })
}

/** Gives the patient the next token of another session. What was paid stays paid. */
export async function moveClinicBooking(
  staffId: string,
  clinicId: string,
  bookingId: string,
  sessionId: string
): Promise<MovedBooking> {
  return db.transaction((tx) =>
    moveBooking(tx, {
      bookingId,
      sessionId,
      staffId,
      check: (booking, session, clinicOfBooking) => {
        if (clinicOfBooking !== clinicId) throw notFound()
        getVisibleStatus(booking)
        if (!canCancel(booking, session)) throw bookingChanged()
      },
    })
  )
}

/** Takes back a payment or a cancellation made a moment ago. */
export async function undoBookingChange(
  clinicId: string,
  bookingId: string,
  change: UndoBookingRequest["change"]
): Promise<void> {
  await db.transaction(async (tx) => {
    const { booking, session } = await lockClinicBooking(tx, clinicId, bookingId)
    const isCancelled = booking.status === "CANCELLED"
    // Once it is undone this is false, so pressing twice cannot undo something older.
    const isStillSo = change === "CANCELLED" ? isCancelled : !isCancelled && booking.paidAt !== null
    const [last] = await tx
      .select()
      .from(bookingEvents)
      .where(and(eq(bookingEvents.bookingId, bookingId), eq(bookingEvents.kind, change)))
      .orderBy(desc(bookingEvents.createdAt))
      .limit(1)
    if (!isStillSo || !last || !canStillUndo(last.createdAt)) throw bookingChanged()

    if (change === "CANCELLED") {
      // In the meantime the seat was free for everyone.
      const counts = (await countSeats([session.id], tx))(session.id)
      if (getSeatsLeft(session, counts) === 0) {
        throw new AppError(409, "SEAT_FULL", "Someone else has taken this seat")
      }
      const patient = getPatient(booking)
      if (patient) await checkNotInQueue(tx, session.id, patient, bookingId)
    }
    await tx
      .update(bookings)
      .set(change === "CANCELLED" ? { status: "CONFIRMED" } : { paidAt: null, paidWith: null })
      .where(eq(bookings.id, bookingId))
    // It was a mistake, so it does not belong in the history either.
    await tx.delete(bookingEvents).where(eq(bookingEvents.id, last.id))
  })
}

/** A booking of this clinic, unchanged until the transaction ends. */
async function lockClinicBooking(tx: Transaction, clinicId: string, bookingId: string) {
  const row = await lockSessionOf(tx, bookingId)
  if (row.clinic.id !== clinicId) throw notFound()
  getVisibleStatus(row.booking)
  return row
}

/** Holds and unpaid bookings are not for this page. R3 has the payments that wait. */
function getVisibleStatus({ status }: BookingRow): ClinicBooking["status"] {
  if (status === "CONFIRMED" || status === "COMPLETED" || status === "CANCELLED") return status
  throw notFound()
}

function canEdit(booking: BookingRow, session: Session): boolean {
  // An emergency went in without a name. The reception often adds it after the visit.
  if (booking.status === "COMPLETED" && booking.patientName === null) return true
  return isStillComing(booking, session)
}

function isStillComing({ status, queueStatus }: BookingRow, { date }: Session): boolean {
  return status === "CONFIRMED" && queueStatus !== "DONE" && date >= getIndiaNow().date
}

function canCancel(booking: BookingRow, session: Session): boolean {
  return isStillComing(booking, session) && booking.queueStatus !== "WITH_DOCTOR"
}

async function addEvent(
  tx: Transaction,
  { id, queueStatus, turnsToWait }: BookingRow,
  kind: "PAID" | "EDITED" | "CANCELLED",
  staffId: string
): Promise<void> {
  await tx.insert(bookingEvents).values({
    bookingId: id,
    kind,
    fromStatus: queueStatus,
    toStatus: queueStatus,
    fromTurnsToWait: turnsToWait,
    staffId,
  })
}

async function countCallsBefore(booking: BookingRow, session: Session): Promise<number | null> {
  if (booking.status !== "CONFIRMED" || session.date !== getIndiaNow().date) return null
  const queue = await db
    .select()
    .from(bookings)
    .where(and(eq(bookings.sessionId, session.id), eq(bookings.status, "CONFIRMED")))
  const index = getCallingOrder(queue).findIndex(({ id }) => id === booking.id)
  return index === -1 ? null : index
}

/** What happened, the latest first. */
async function getHistory(booking: BookingRow): Promise<BookingHistoryItem[]> {
  const [events, [approval]] = await Promise.all([
    db
      .select({
        kind: bookingEvents.kind,
        toStatus: bookingEvents.toStatus,
        callId: bookingEvents.callId,
        createdAt: bookingEvents.createdAt,
        staffName: users.name,
        fromToken: bookingEvents.fromToken,
        fromDate: sessions.date,
      })
      .from(bookingEvents)
      .leftJoin(users, eq(users.id, bookingEvents.staffId))
      .leftJoin(sessions, eq(sessions.id, bookingEvents.fromSessionId))
      .where(eq(bookingEvents.bookingId, booking.id))
      .orderBy(asc(bookingEvents.createdAt)),
    // Who accepted a payment that the patient sent.
    db
      .select({ staffName: users.name })
      .from(paymentProofs)
      .leftJoin(users, eq(users.id, paymentProofs.reviewedBy))
      .where(
        and(
          eq(paymentProofs.bookingId, booking.id),
          isNotNull(paymentProofs.reviewedAt),
          isNull(paymentProofs.rejection)
        )
      )
      .orderBy(desc(paymentProofs.reviewedAt))
      .limit(1),
  ])
  const isWalkIn = booking.userId === null
  // Whoever gives a walk-in the token checks them in too. Both are saved at the same moment.
  const added = isWalkIn
    ? events.find(({ createdAt }) => createdAt.getTime() === booking.createdAt.getTime())
    : undefined
  const addedBy = added?.staffName ?? null

  /** The patient's token at this moment: the one that the next move took away, else the one now. */
  const getTokenAt = (time: Date) =>
    events.find(({ kind, createdAt }) => kind === "MOVED" && createdAt > time)?.fromToken ??
    booking.tokenNumber

  const items: BookingHistoryItem[] = []
  for (const { kind, toStatus, callId, createdAt, staffName, fromToken, fromDate } of events) {
    // Others were called, or an emergency interrupted the visit. That says nothing about them.
    if (kind === "WAITED" || (callId !== null && toStatus === "CHECKED_IN")) continue
    // The payment comes from the booking, because not every payment has an event.
    if (kind === "PAID") continue
    const type = kind === "QUEUE" ? toStatus : kind
    if (type === "NOT_ARRIVED") continue
    items.push({
      type,
      token: getTokenAt(createdAt),
      movedFrom:
        fromToken !== null && fromDate !== null ? { date: fromDate, token: fromToken } : null,
      at: createdAt.toISOString(),
      staffName,
    })
  }
  if (booking.paidAt) {
    const event = events.findLast(({ kind }) => kind === "PAID")
    items.push({
      type: "PAID",
      token: getTokenAt(booking.paidAt),
      movedFrom: null,
      at: booking.paidAt.toISOString(),
      staffName: (event ?? approval)?.staffName ?? addedBy,
    })
  }
  // ISO dates sort like text.
  items.sort((a, b) => b.at.localeCompare(a.at))
  return [
    ...items,
    {
      type: isWalkIn ? "TOKEN_GIVEN" : "BOOKED",
      token: getTokenAt(booking.createdAt),
      movedFrom: null,
      at: booking.createdAt.toISOString(),
      staffName: addedBy,
    },
  ]
}

function notFound() {
  return new AppError(404, "NOT_FOUND", "This booking does not exist")
}

function bookingChanged() {
  return new AppError(409, "BOOKING_CHANGED", "This booking has changed")
}
