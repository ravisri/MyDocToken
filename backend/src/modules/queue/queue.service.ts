import { and, asc, desc, eq, inArray } from "drizzle-orm"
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

/** Today's queue of one session. */
export async function getClinicQueue(
  clinicId: string,
  requestedId: string | undefined
): Promise<ClinicQueueResponse> {
  const now = getIndiaNow()
  const today = await db
    .select({ session: sessions, doctorName: doctors.name })
    .from(sessions)
    .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
    .where(and(eq(doctors.clinicId, clinicId), eq(sessions.date, now.date)))
    .orderBy(asc(sessions.startTime), asc(doctors.name), asc(sessions.id))

  const chosen = requestedId
    ? today.find(({ session }) => session.id === requestedId)
    : // The earliest that is not over: it runs now, or comes next.
      (today.find(({ session }) => session.endTime > now.time) ?? today.at(-1))
  // Also for a link from yesterday, or a session of another clinic.
  if (requestedId && !chosen) {
    throw new AppError(404, "NOT_FOUND", "This session is not today")
  }

  const rows = chosen
    ? await db
        .select()
        .from(bookings)
        .where(
          and(
            eq(bookings.sessionId, chosen.session.id),
            inArray(bookings.status, ["CONFIRMED", "COMPLETED"])
          )
        )
    : []
  const isSeen = (row: BookingRow) => row.status === "COMPLETED" || row.queueStatus === "DONE"
  const active = rows.filter((row) => !isSeen(row))
  const callingOrder = getCallingOrder(active)

  return {
    sessions: today.map(({ session, doctorName }) => ({
      id: session.id,
      doctorName,
      type: session.type,
      start: session.startTime.slice(0, 5),
      end: session.endTime.slice(0, 5),
    })),
    sessionId: chosen?.session.id ?? null,
    patients: getListOrder(active).map((row) => toPatient(row, callingOrder.indexOf(row))),
    nextToken: callingOrder[0]?.tokenNumber ?? null,
    counts: {
      waiting: callingOrder.length,
      notArrived: active.filter(({ queueStatus }) => queueStatus === "NOT_ARRIVED").length,
      seen: rows.length - active.length,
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
    // getClinicQueue() has already left out the ones who are done.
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
    if (!last || last.toStatus !== booking.queueStatus || !canStillUndo(last.createdAt)) {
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

function queueChanged() {
  return new AppError(409, "QUEUE_CHANGED", "This patient's place in the queue has changed")
}
