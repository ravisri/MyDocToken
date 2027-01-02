import { randomUUID } from "node:crypto"
import { and, desc, eq, isNotNull, min, ne, sql } from "drizzle-orm"
import type {
  Call,
  CallAction,
  CallRequest,
  CurrentPatient,
  DoctorQueuePatient,
  DoctorQueueResponse,
} from "../../../../shared/doctor-queue.js"
import { db } from "../../db/client.js"
import { bookingEvents, bookings, doctors, sessions, type BookingRow } from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"
import { getIndiaNow } from "../../lib/india-time.js"
import { canStillUndo } from "../../lib/undo.js"
import type { Transaction } from "../bookings/bookings.service.js"
import { CALLED_FIRST, getCallingOrder } from "../queue/queue-order.js"
import { findQueue, findTodaysSessions, queueChanged } from "../queue/queue.service.js"

type Doctor = { userId: string; doctorId: string }

/** What a button does with the patient who is with the doctor. */
const leaving = {
  next: { queueStatus: "DONE", status: "COMPLETED", turnsToWait: 0 },
  complete: { queueStatus: "DONE", status: "COMPLETED", turnsToWait: 0 },
  skip: { queueStatus: "SKIPPED", status: "CONFIRMED", turnsToWait: 0 },
  // They wait outside, and go in again after the emergency. See getFirstPlace().
  emergency: { queueStatus: "CHECKED_IN", status: "CONFIRMED", turnsToWait: CALLED_FIRST },
} as const satisfies Record<CallAction, Partial<BookingRow>>

/** Today's queue of one session, as the doctor sees it. */
export async function getDoctorQueue(
  clinicId: string,
  doctorId: string,
  requestedId: string | undefined
): Promise<DoctorQueueResponse> {
  const today = await findTodaysSessions(eq(doctors.id, doctorId), requestedId)
  const { active, seen } = today.sessionId
    ? await findQueue(today.sessionId)
    : { active: [], seen: [] }
  const withStatus = (status: BookingRow["queueStatus"]) =>
    active
      .filter(({ queueStatus }) => queueStatus === status)
      .sort((a, b) => a.tokenNumber - b.tokenNumber)
  const [current] = withStatus("WITH_DOCTOR")

  return {
    ...today,
    current: current ? await toCurrentPatient(clinicId, current) : null,
    waiting: getCallingOrder(active).map(toPatient),
    skipped: withStatus("SKIPPED").map(toPatient),
    notArrivedTokens: withStatus("NOT_ARRIVED").map(({ tokenNumber }) => tokenNumber),
    seen: seen.length,
    serverNow: new Date().toISOString(),
  }
}

/** Phone and note are left out on purpose: this list stays open on the doctor's screen. */
function toPatient(row: BookingRow): DoctorQueuePatient {
  return {
    bookingId: row.id,
    token: row.tokenNumber,
    name: row.patientName,
    age: row.patientAge,
    problems: row.problems,
  }
}

async function toCurrentPatient(clinicId: string, row: BookingRow): Promise<CurrentPatient> {
  const [[called], lastVisit] = await Promise.all([
    db
      .select({ isEmergency: bookingEvents.isEmergency })
      .from(bookingEvents)
      .where(
        and(
          eq(bookingEvents.bookingId, row.id),
          eq(bookingEvents.kind, "QUEUE"),
          eq(bookingEvents.toStatus, "WITH_DOCTOR")
        )
      )
      .orderBy(desc(bookingEvents.createdAt))
      .limit(1),
    findLastVisit(clinicId, row),
  ])
  return {
    ...toPatient(row),
    isEmergency: row.tokenNumber < 0 || (called?.isEmergency ?? false),
    lastVisit,
  }
}

/** The same phone and name is the same person, as in same-patient.ts. */
async function findLastVisit(clinicId: string, row: BookingRow): Promise<string | null> {
  if (row.patientName === null || row.patientPhone === null) return null
  const [visit] = await db
    .select({ date: sessions.date })
    .from(bookings)
    .innerJoin(sessions, eq(sessions.id, bookings.sessionId))
    .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
    .where(
      and(
        eq(doctors.clinicId, clinicId),
        eq(bookings.status, "COMPLETED"),
        eq(bookings.patientPhone, row.patientPhone),
        sql`lower(${bookings.patientName}) = lower(${row.patientName})`,
        ne(bookings.id, row.id)
      )
    )
    .orderBy(desc(sessions.date))
    .limit(1)
  return visit?.date ?? null
}

/** All buttons of the doctor: the current patient leaves, and someone else may go in. */
export async function changeCurrentPatient(
  doctor: Doctor,
  sessionId: string,
  action: CallAction,
  { currentId, callId }: CallRequest
): Promise<Call> {
  return db.transaction(async (tx) => {
    const fee = await lockOwnSession(tx, doctor, sessionId)
    const { active } = await findQueue(sessionId, tx)
    const current = active.find(({ queueStatus }) => queueStatus === "WITH_DOCTOR")
    const waiting = getCallingOrder(active)
    const called = waiting.find(({ id }) => id === callId)
    // Pressed twice, or the reception changed this patient in the meantime.
    if ((current?.id ?? null) !== currentId || (callId !== null && !called)) throw queueChanged()

    const isEmergency = action === "emergency"
    const call = { id: randomUUID(), at: await getTimeNow(tx) }
    const event = { callId: call.id, createdAt: call.at, staffId: doctor.userId }

    // First out, then in: the database allows one patient with the doctor.
    if (current) {
      await tx
        .update(bookings)
        .set({ ...leaving[action], ...(isEmergency && { turnsToWait: getFirstPlace(waiting) }) })
        .where(eq(bookings.id, current.id))
      await tx.insert(bookingEvents).values({
        ...event,
        bookingId: current.id,
        fromStatus: current.queueStatus,
        toStatus: leaving[action].queueStatus,
        fromTurnsToWait: current.turnsToWait,
      })
    }
    let token: number | null = null
    if (called) {
      token = called.tokenNumber
      await tx
        .update(bookings)
        .set({ queueStatus: "WITH_DOCTOR", turnsToWait: 0 })
        .where(eq(bookings.id, called.id))
      await tx.insert(bookingEvents).values({
        ...event,
        bookingId: called.id,
        fromStatus: called.queueStatus,
        toStatus: "WITH_DOCTOR",
        fromTurnsToWait: called.turnsToWait,
        isEmergency,
      })
    } else if (isEmergency) {
      const created = await addEmergency(tx, sessionId, fee, call.at)
      token = created.token
      await tx.insert(bookingEvents).values({
        ...event,
        bookingId: created.id,
        fromStatus: "NOT_ARRIVED",
        toStatus: "WITH_DOCTOR",
        fromTurnsToWait: 0,
        isEmergency,
      })
    }

    if (called || isEmergency) {
      for (const other of waiting) {
        if (other.id === called?.id || other.turnsToWait <= 0) continue
        await tx
          .update(bookings)
          .set({ turnsToWait: other.turnsToWait - 1 })
          .where(eq(bookings.id, other.id))
        await tx.insert(bookingEvents).values({
          ...event,
          bookingId: other.id,
          kind: "WAITED",
          fromStatus: other.queueStatus,
          toStatus: other.queueStatus,
          fromTurnsToWait: other.turnsToWait,
        })
      }
    }
    return { id: call.id, token }
  })
}

/** Before everyone, also before someone who had to leave for an earlier emergency. */
function getFirstPlace(waiting: BookingRow[]): number {
  return Math.min(0, ...waiting.map(({ turnsToWait }) => turnsToWait)) + CALLED_FIRST
}

/** Takes back the last button, for everyone it changed. */
export async function undoCall(doctor: Doctor, sessionId: string, callId: string): Promise<void> {
  await db.transaction(async (tx) => {
    await lockOwnSession(tx, doctor, sessionId)
    const [last] = await tx
      .select({ callId: bookingEvents.callId, createdAt: bookingEvents.createdAt })
      .from(bookingEvents)
      .innerJoin(bookings, eq(bookings.id, bookingEvents.bookingId))
      .where(and(eq(bookings.sessionId, sessionId), isNotNull(bookingEvents.callId)))
      .orderBy(desc(bookingEvents.createdAt))
      .limit(1)
    if (last?.callId !== callId || !canStillUndo(last.createdAt)) throw queueChanged()

    const changes = await tx
      .select({ event: bookingEvents, booking: bookings })
      .from(bookingEvents)
      .innerJoin(bookings, eq(bookings.id, bookingEvents.bookingId))
      .where(eq(bookingEvents.callId, callId))
    await tx.delete(bookingEvents).where(eq(bookingEvents.callId, callId))

    // First out, then in, like the call itself.
    changes.sort(
      (a, b) =>
        Number(b.event.toStatus === "WITH_DOCTOR") - Number(a.event.toStatus === "WITH_DOCTOR")
    )
    for (const { event, booking } of changes) {
      const isSame =
        booking.sessionId === sessionId &&
        booking.queueStatus === event.toStatus &&
        (booking.status === "CONFIRMED" || booking.status === "COMPLETED")
      if (event.kind === "WAITED") {
        // Someone who was cancelled or moved in the meantime has no place to give back.
        if (!isSame) continue
      } else if (!isSame) {
        throw queueChanged()
      }

      const isNewEmergency = booking.tokenNumber < 0 && event.fromStatus === "NOT_ARRIVED"
      await tx
        .update(bookings)
        .set({
          status: isNewEmergency ? "CANCELLED" : "CONFIRMED",
          queueStatus: event.fromStatus,
          turnsToWait: event.fromTurnsToWait,
        })
        .where(eq(bookings.id, booking.id))
      if (isNewEmergency) {
        await tx.insert(bookingEvents).values({
          bookingId: booking.id,
          kind: "CANCELLED",
          fromStatus: event.fromStatus,
          toStatus: event.fromStatus,
          fromTurnsToWait: 0,
          staffId: doctor.userId,
        })
      }
    }
  })
}

/** Like lockSessionOf(): changes of one session wait for each other. Returns the doctor's fee. */
async function lockOwnSession(
  tx: Transaction,
  { doctorId }: Doctor,
  sessionId: string
): Promise<number> {
  const [row] = await tx
    .select({ date: sessions.date, fee: doctors.fee })
    .from(sessions)
    .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
    .where(and(eq(sessions.id, sessionId), eq(sessions.doctorId, doctorId)))
    .for("update", { of: sessions })
  if (!row) throw new AppError(403, "FORBIDDEN", "This is not your session")
  // The page stayed open until the next day.
  if (row.date !== getIndiaNow().date) throw queueChanged()
  return row.fee
}

/**
 * The time after the lock, from the database. The default of created_at is when the transaction
 * started, so a request that had to wait would look older than the one before it.
 */
async function getTimeNow(tx: Transaction): Promise<Date> {
  const { rows } = await tx.execute<{ now: Date | string }>(sql`select clock_timestamp() as now`)
  if (!rows[0]) throw new Error("The database did not send its time")
  return new Date(rows[0].now)
}

/**
 * A patient who goes in at once, without a token. The reception adds the name and takes the fee
 * later. Also when the session is full: an emergency cannot wait for a free seat.
 */
async function addEmergency(
  tx: Transaction,
  sessionId: string,
  fee: number,
  now: Date
): Promise<{ id: string; token: number }> {
  const [given] = await tx
    .select({ last: min(bookings.tokenNumber) })
    .from(bookings)
    .where(eq(bookings.sessionId, sessionId))
  // A moved booking left the session, but its old number stays used. See countSeats().
  const [moved] = await tx
    .select({ last: min(bookingEvents.fromToken) })
    .from(bookingEvents)
    .where(eq(bookingEvents.fromSessionId, sessionId))
  const [created] = await tx
    .insert(bookings)
    .values({
      sessionId,
      tokenNumber: Math.min(given?.last ?? 0, moved?.last ?? 0, 0) - 1,
      status: "CONFIRMED",
      queueStatus: "WITH_DOCTOR",
      fee,
      estimatedAt: now,
      createdAt: now,
    })
    .returning({ id: bookings.id, token: bookings.tokenNumber })
  if (!created) throw new Error("The emergency was not saved")
  return created
}
