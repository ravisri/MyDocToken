import { and, count, eq, gt, inArray, max, or, sql, type SQL } from "drizzle-orm"
import type { SessionStatus } from "../../../../shared/doctors.js"
import type { WalkInSession } from "../../../../shared/walk-ins.js"
import { db } from "../../db/client.js"
import { bookingEvents, bookings, sessions, type Session } from "../../db/schema.js"
import { addDays, toIndiaDate, type getIndiaNow } from "../../lib/india-time.js"

/** Patients can book today and the next 7 days. */
export const DAYS_AHEAD = 7
/** Online booking stops this long before a session ends, so the patient can still be seen. */
const CUTOFF_MINUTES = 30
const MINUTE_MS = 60_000
const ESTIMATE_STEP_MS = 5 * MINUTE_MS

type IndiaNow = ReturnType<typeof getIndiaNow>

export type SeatCounts = {
  confirmed: number
  /** UPI payment sent, or being corrected within its time limit. The seat is kept. */
  pending: number
  held: number
  /** The highest token number given so far, also to people who cancelled or moved away. */
  lastToken: number
}

export type OwnHold = { token: number; estimatedAt: Date }

/** A hold, and a payment that was rejected once, take a seat only until their time is over. */
const isConfirmed = inArray(bookings.status, ["CONFIRMED", "COMPLETED"])
const hasTimeLeft = () => gt(bookings.holdExpiresAt, new Date())
const isPending = () =>
  or(
    eq(bookings.status, "PAYMENT_PENDING"),
    and(eq(bookings.status, "PAYMENT_REJECTED"), hasTimeLeft())
  )
const isHeld = () => and(eq(bookings.status, "HELD"), hasTimeLeft())

/** Counts the seats of many sessions at once. Pass tx to count inside a transaction. */
export async function countSeats(
  sessionIds: string[],
  database: Pick<typeof db, "select"> = db
): Promise<(sessionId: string) => SeatCounts> {
  if (sessionIds.length === 0) return () => ({ confirmed: 0, pending: 0, held: 0, lastToken: 0 })
  // One after another: inside a transaction there is only one connection.
  const rows = await database
    .select({
      sessionId: bookings.sessionId,
      confirmed: sql<number>`count(*) filter (where ${isConfirmed})`.mapWith(Number),
      pending: sql<number>`count(*) filter (where ${isPending()})`.mapWith(Number),
      held: sql<number>`count(*) filter (where ${isHeld()})`.mapWith(Number),
      lastToken: max(bookings.tokenNumber),
    })
    .from(bookings)
    .where(inArray(bookings.sessionId, sessionIds))
    .groupBy(bookings.sessionId)
  // A moved booking is not in its old session any more, but its old number stays used.
  const moved = await database
    .select({ sessionId: bookingEvents.fromSessionId, lastToken: max(bookingEvents.fromToken) })
    .from(bookingEvents)
    .where(inArray(bookingEvents.fromSessionId, sessionIds))
    .groupBy(bookingEvents.fromSessionId)

  const bySession = new Map(rows.map((row) => [row.sessionId, row]))
  const movedTokens = new Map(moved.map((row) => [row.sessionId, row.lastToken]))
  // A session without bookings has no row.
  return (sessionId) => {
    const row = bySession.get(sessionId)
    return {
      confirmed: row?.confirmed ?? 0,
      pending: row?.pending ?? 0,
      held: row?.held ?? 0,
      lastToken: Math.max(row?.lastToken ?? 0, movedTokens.get(sessionId) ?? 0),
    }
  }
}

/**
 * The seats as one patient sees them: their own hold counts as free, with its token as the
 * next one. Without this, a patient who holds the last seat and goes back would see "Full".
 */
export async function countSeatsFor(
  userId: string,
  sessionIds: string[]
): Promise<(sessionId: string) => SeatCounts & { ownHold: OwnHold | null }> {
  const [getCounts, [hold]] = await Promise.all([
    countSeats(sessionIds),
    db
      .select({
        sessionId: bookings.sessionId,
        token: bookings.tokenNumber,
        estimatedAt: bookings.estimatedAt,
      })
      .from(bookings)
      .where(and(eq(bookings.userId, userId), isHeld())),
  ])
  return (sessionId) => {
    const counts = getCounts(sessionId)
    if (hold?.sessionId !== sessionId) return { ...counts, ownHold: null }
    return { ...counts, held: Math.max(0, counts.held - 1), ownHold: hold }
  }
}

export function getSeatsLeft(session: Session, counts: SeatCounts): number {
  return Math.max(0, session.capacity - getSeatsTaken(counts))
}

function getSeatsTaken({ confirmed, pending, held }: SeatCounts): number {
  return confirmed + pending + held
}

/** The same as getSeatsLeft(), for sorting in the database. Use it in a query on sessions. */
export function seatsLeftSql(): SQL<number> {
  const taken = db
    .select({ value: count() })
    .from(bookings)
    .where(and(eq(bookings.sessionId, sessions.id), or(isConfirmed, isPending(), isHeld())))
  return sql<number>`${sessions.capacity} - (${taken})`
}

/** Today, only sessions that end after this time can be booked. */
export function getCutoffTime({ time }: IndiaNow): string {
  const [hour = 0, minute = 0, second = 0] = time.split(":").map(Number)
  const minutes = hour * 60 + minute + CUTOFF_MINUTES
  // "24:00:00" is after every session, so late at night nothing is left to book.
  if (minutes >= 24 * 60) return "24:00:00"
  return [Math.floor(minutes / 60), minutes % 60, second]
    .map((part) => String(part).padStart(2, "0"))
    .join(":")
}

export function getSessionStatus(
  session: Session,
  counts: SeatCounts,
  now: IndiaNow
): SessionStatus {
  const isToday = session.date === now.date
  if (session.date < now.date || (isToday && session.endTime <= now.time)) return "ENDED"
  if (isToday && session.endTime <= getCutoffTime(now)) return "CLOSED"
  // Further ahead, the doctor's plans can still change.
  if (session.date > addDays(now.date, DAYS_AHEAD)) return "CLOSED"
  return getSeatsLeft(session, counts) > 0 ? "OPEN" : "FULL"
}

/** For people at the desk: until the session ends, without the cut-off of online booking. */
export function getWalkInStatus(
  session: Session,
  counts: SeatCounts,
  now: IndiaNow
): WalkInSession["status"] {
  if (session.date !== now.date || session.endTime <= now.time) return "ENDED"
  return getSeatsLeft(session, counts) > 0 ? "OPEN" : "FULL"
}

/**
 * About when the next patient is called: every seat gets an equal part of the session.
 * Uses the seats taken and not the token number, because cancelled numbers leave gaps.
 */
export function estimateNextVisit(session: Session, counts: SeatCounts): Date {
  const start = toIndiaDate(session.date, session.startTime).getTime()
  const end = toIndiaDate(session.date, session.endTime).getTime()
  const planned = Math.max(start + getSeatsTaken(counts) * getMsPerPatient(session), Date.now())
  return new Date(Math.min(roundUp(planned), end))
}

/**
 * On the day: about when someone goes in who has this many people before them, the one with the
 * doctor included. Not limited by the end of the session, because doctors often finish late.
 */
export function estimateTurn(session: Session, before: number, hasStarted: boolean): Date {
  const start = toIndiaDate(session.date, session.startTime).getTime()
  const from = hasStarted ? Date.now() : Math.max(start, Date.now())
  return new Date(roundUp(from + before * getMsPerPatient(session)))
}

/** Every seat gets an equal part of the session. */
function getMsPerPatient({ date, startTime, endTime, capacity }: Session): number {
  return (toIndiaDate(date, endTime).getTime() - toIndiaDate(date, startTime).getTime()) / capacity
}

function roundUp(time: number): number {
  return Math.ceil(time / ESTIMATE_STEP_MS) * ESTIMATE_STEP_MS
}
