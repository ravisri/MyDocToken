import { and, asc, desc, eq, inArray, type SQL } from "drizzle-orm"
import {
  TURNS_AFTER_RETURN,
  type ClinicQueueResponse,
  type QueueAction,
  type QueuePatient,
  type QueueStatus,
} from "../../../../shared/queue.js"
import { db } from "../../db/client.js"
import { bookingEvents, bookings, doctors, sessions, type BookingRow } from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"
import { getIndiaNow } from "../../lib/india-time.js"
import { canStillUndo } from "../../lib/undo.js"
import { lockSessionOf, type Transaction } from "../bookings/bookings.service.js"
import { getCallingOrder, getListOrder } from "./queue-order.js"

/** What each action does, and for whom it is allowed. */
const actions: Record<QueueAction, { from: QueueStatus[]; to: QueueStatus; turnsToWait: number }> = {
  // A no-show can still arrive late.
  "check-in": { from: ["NOT_ARRIVED", "NO_SHOW"], to: "CHECKED_IN", turnsToWait: 0 },
  "no-show": { from: ["NOT_ARRIVED"], to: "NO_SHOW", turnsToWait: 0 },
  return: { from: ["SKIPPED"], to: "RETURNED", turnsToWait: TURNS_AFTER_RETURN },
}

/** Today's sessions of a clinic, or of one of its doctors. The earliest first. */
export async function findTodaysSessions(where: SQL | undefined, requestedId: string | undefined) {
  const now = getIndiaNow()
  const today = await db
    .select({ session: sessions, doctorName: doctors.name })
    .from(sessions)
    .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
    .where(and(where, eq(sessions.date, now.date)))
    .orderBy(asc(sessions.startTime), asc(doctors.name), asc(sessions.id))

  const chosen = requestedId
    ? today.find(({ session }) => session.id === requestedId)
    : // The earliest that is not over: it runs now, or comes next.
      (today.find(({ session }) => session.endTime > now.time) ?? today.at(-1))
  // Also for a link from yesterday, or a session of another clinic.
  if (requestedId && !chosen) {
    throw new AppError(404, "NOT_FOUND", "This session is not today")
  }
  return {
    sessions: today.map(({ session, doctorName }) => ({
      id: session.id,
      doctorName,
      type: session.type,
      start: session.startTime.slice(0, 5),
      end: session.endTime.slice(0, 5),
    })),
    sessionId: chosen?.session.id ?? null,
  }
}

/** The patients of a session who have a token, and those who were already seen. */
export async function findQueue(sessionId: string, database: Pick<typeof db, "select"> = db) {
  const rows = await database
    .select()
    .from(bookings)
    .where(
      and(
        eq(bookings.sessionId, sessionId),
        inArray(bookings.status, ["CONFIRMED", "COMPLETED"])
      )
    )
  const active = rows.filter(
    ({ status, queueStatus }) => status !== "COMPLETED" && queueStatus !== "DONE"
  )
  return { active, seen: rows.filter((row) => !active.includes(row)) }
}

/** Today's queue of one session. */
export async function getClinicQueue(
  clinicId: string,
  requestedId: string | undefined
): Promise<ClinicQueueResponse> {
  const today = await findTodaysSessions(eq(doctors.clinicId, clinicId), requestedId)
  const { active, seen } = today.sessionId
    ? await findQueue(today.sessionId)
    : { active: [], seen: [] }
  const callingOrder = getCallingOrder(active)

  return {
    ...today,
    patients: getListOrder(active).map((row) => toPatient(row, callingOrder.indexOf(row))),
    nextToken: callingOrder[0]?.tokenNumber ?? null,
    withoutDetails: seen
      .filter(({ tokenNumber, patientName }) => tokenNumber < 0 && patientName === null)
      .map(({ id, tokenNumber }) => ({ bookingId: id, token: tokenNumber, name: null })),
    counts: {
      waiting: callingOrder.length,
      notArrived: active.filter(({ queueStatus }) => queueStatus === "NOT_ARRIVED").length,
      seen: seen.length,
    },
    serverNow: new Date().toISOString(),
  }
}

function toPatient(row: BookingRow, callingIndex: number): QueuePatient {
  return {
    bookingId: row.id,
    token: row.tokenNumber,
    name: row.patientName,
    age: row.patientAge,
    isWalkIn: row.userId === null,
    // findQueue() has already left out the ones who are done.
    status: row.queueStatus as QueuePatient["status"],
    estimatedAt: row.estimatedAt.toISOString(),
    feeDue: row.paidAt === null ? row.fee : null,
    callsBefore: callingIndex === -1 ? null : callingIndex,
  }
}

export async function changeQueue(
  staffId: string,
  clinicId: string,
  bookingId: string,
  action: QueueAction
): Promise<void> {
  const { from, to, turnsToWait } = actions[action]
  await db.transaction(async (tx) => {
    const booking = await lockTodaysBooking(tx, clinicId, bookingId)
    if (!from.includes(booking.queueStatus)) throw queueChanged()
    await tx
      .update(bookings)
      .set({ queueStatus: to, turnsToWait })
      .where(eq(bookings.id, bookingId))
    await tx.insert(bookingEvents).values({
      bookingId,
      fromStatus: booking.queueStatus,
      toStatus: to,
      fromTurnsToWait: booking.turnsToWait,
      staffId,
    })
  })
}

/** Takes back the last change of a patient, made a moment ago. */
export async function undoQueueChange(clinicId: string, bookingId: string): Promise<void> {
  await db.transaction(async (tx) => {
    const booking = await lockTodaysBooking(tx, clinicId, bookingId)
    const [last] = await tx
      .select()
      .from(bookingEvents)
      .where(and(eq(bookingEvents.bookingId, bookingId), eq(bookingEvents.kind, "QUEUE")))
      .orderBy(desc(bookingEvents.createdAt))
      .limit(1)
    if (
      !last ||
      // The doctor did this, and it changed other patients too. Only the doctor takes it back.
      last.callId !== null ||
      last.toStatus !== booking.queueStatus ||
      !canStillUndo(last.createdAt)
    ) {
      throw queueChanged()
    }
    await tx
      .update(bookings)
      .set({ queueStatus: last.fromStatus, turnsToWait: last.fromTurnsToWait })
      .where(eq(bookings.id, bookingId))
    // It was a mistake, so it does not belong in the history either.
    await tx.delete(bookingEvents).where(eq(bookingEvents.id, last.id))
  })
}

/** A confirmed booking of this clinic for today, unchanged until the transaction ends. */
async function lockTodaysBooking(tx: Transaction, clinicId: string, bookingId: string) {
  const { booking, session, clinic } = await lockSessionOf(tx, bookingId)
  if (clinic.id !== clinicId) {
    throw new AppError(404, "NOT_FOUND", "This booking does not exist")
  }
  if (booking.status !== "CONFIRMED" || session.date !== getIndiaNow().date) throw queueChanged()
  return booking
}

export function queueChanged() {
  return new AppError(409, "QUEUE_CHANGED", "This patient's place in the queue has changed")
}
