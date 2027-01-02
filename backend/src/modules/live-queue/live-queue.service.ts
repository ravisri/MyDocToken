import { eq } from "drizzle-orm"
import { LINE_LENGTH, type LiveQueue, type QueuePoint } from "../../../../shared/live-queue.js"
import { db } from "../../db/client.js"
import { bookings, sessions, type BookingRow } from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"
import { getIndiaNow, toIndiaDate } from "../../lib/india-time.js"
import { checkOwner } from "../bookings/bookings.service.js"
import { estimateTurn } from "../bookings/seats.js"
import { getCallingOrder } from "../queue/queue-order.js"
import { findQueue } from "../queue/queue.service.js"

/** Today's queue as the patient of this booking sees it. */
export async function getLiveQueue(userId: string, bookingId: string): Promise<LiveQueue> {
  const [row] = await db
    .select({ booking: bookings, session: sessions })
    .from(bookings)
    .innerJoin(sessions, eq(sessions.id, bookings.sessionId))
    .where(eq(bookings.id, bookingId))
  if (!row) throw new AppError(404, "NOT_FOUND", "This booking does not exist")
  checkOwner(row.booking, userId)
  const { session } = row
  if (session.date !== getIndiaNow().date) throw notOpen()

  const { active, seen } = await findQueue(session.id)
  // From the same answer as the others, so their places always fit together.
  const own = active.find(({ id }) => id === bookingId)
  if (!own) throw notOpen()

  const current = active.find(({ queueStatus }) => queueStatus === "WITH_DOCTOR")
  const isInside = current?.id === own.id
  const ahead = isInside ? [] : findAhead(active, own)
  const startsAt = toIndiaDate(session.date, session.startTime)
  const hasStarted = current !== undefined || seen.length > 0 || startsAt.getTime() <= Date.now()
  const before = (ahead?.length ?? 0) + (current ? 1 : 0)

  return {
    // findQueue() has already left out the ones who are done.
    status: own.queueStatus as LiveQueue["status"],
    ahead: ahead?.length ?? null,
    currentToken: current?.tokenNumber ?? null,
    turnAt:
      ahead === null || isInside ? null : estimateTurn(session, before, hasStarted).toISOString(),
    hasStarted,
    startsAt: startsAt.toISOString(),
    line: ahead === null ? [] : getLine(seen, isInside ? undefined : current, ahead, own),
    serverNow: new Date().toISOString(),
  }
}

/**
 * Who goes in before this patient, the next one first. null when they have no place.
 * Someone who has arrived can be called at any moment, so only the others who have arrived count.
 * For someone at home, lower tokens that have not arrived count too: those people are also still
 * at home, and without them the number would be too low.
 */
function findAhead(active: BookingRow[], own: BookingRow): BookingRow[] | null {
  if (own.queueStatus === "SKIPPED" || own.queueStatus === "NO_SHOW") return null
  const order =
    own.queueStatus === "NOT_ARRIVED"
      ? getCallingOrder(
          active.map((row) =>
            row.queueStatus === "NOT_ARRIVED" && row.tokenNumber <= own.tokenNumber
              ? { ...row, queueStatus: "CHECKED_IN" as const }
              : row
          )
        )
      : getCallingOrder(active)
  return order.slice(
    0,
    order.findIndex(({ id }) => id === own.id)
  )
}

/** The circles. Free places before the first one show who was seen last. */
function getLine(
  seen: BookingRow[],
  current: BookingRow | undefined,
  ahead: BookingRow[],
  own: BookingRow
): QueuePoint[] {
  const now: QueuePoint[] = current ? [{ state: "NOW", token: current.tokenNumber }] : []
  const places = LINE_LENGTH - 1 - now.length
  const shown = ahead.length > places ? ahead.slice(0, places - 1) : ahead
  const hidden = ahead.length - shown.length
  const free = places - ahead.length
  const done = seen
    // An emergency has no place between the tokens.
    .filter(({ tokenNumber }) => tokenNumber > 0)
    .sort((a, b) => a.tokenNumber - b.tokenNumber)

  return [
    // slice(-0) would be everyone.
    ...(free > 0 ? done.slice(-free) : []).map(
      ({ tokenNumber }): QueuePoint => ({ state: "DONE", token: tokenNumber })
    ),
    ...now,
    ...shown.map(({ tokenNumber }): QueuePoint => ({ state: "WAITING", token: tokenNumber })),
    ...(hidden > 0 ? [{ state: "MORE" as const, count: hidden }] : []),
    { state: "YOU", token: own.tokenNumber },
  ]
}

function notOpen() {
  return new AppError(409, "QUEUE_NOT_OPEN", "This booking has no place in today's queue")
}
