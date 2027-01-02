import type { Booking } from "@shared/bookings"
import type { LiveQueue } from "@shared/live-queue"

import type { VisitStage } from "@/lib/visit-stage"

/** With this many people ahead, it is time to leave home. */
export const LEAVE_AT = 3
/** Before the doctor starts, nobody has to leave earlier than this. */
const LEAVE_BEFORE_START_MS = 30 * 60_000

/**
 * What the patient should do now. STAY: wait. LEAVE: go to the clinic. COME: be there. NEXT: wait
 * at the door. INSIDE: with the doctor. MISSED: skipped, or not there.
 */
export type QueueStage =
  "STAY" | "LEAVE" | "COME" | "NEXT" | "INSIDE" | "MISSED"

export function getQueueStage(queue: LiveQueue): QueueStage {
  const { status, ahead } = queue
  if (status === "WITH_DOCTOR") return "INSIDE"
  if (ahead === null) return "MISSED"
  // The first patients of a session: few are ahead, but the doctor is not there yet.
  if (ahead > LEAVE_AT || isLongBeforeStart(queue)) return "STAY"
  if (ahead === LEAVE_AT) return "LEAVE"
  return ahead > 0 ? "COME" : "NEXT"
}

/** The patient has told the reception that they are there. */
export function hasArrived({ status }: LiveQueue): boolean {
  return status === "CHECKED_IN" || status === "RETURNED"
}

/** Only these bookings have a live queue (P10). */
export function hasLiveQueue({ status, session, serverDate }: Booking) {
  return status === "CONFIRMED" && session.date === serverDate
}

/** P10 */
export function toLiveQueuePath({ id }: Pick<Booking, "id">) {
  return `/bookings/${id}/queue`
}

/** By the server's clock, because the phone's can be wrong. */
function isLongBeforeStart({ hasStarted, startsAt, serverNow }: LiveQueue) {
  return (
    !hasStarted &&
    Date.parse(startsAt) - Date.parse(serverNow) > LEAVE_BEFORE_START_MS
  )
}

/** The same for P9's advice. Never OVER: doctors often finish after the session's time. */
export function getLiveVisitStage(
  queue: LiveQueue
): Exclude<VisitStage, "OVER"> {
  if (getQueueStage(queue) !== "STAY") return "DUE"
  return queue.hasStarted ? "STARTED" : "WAITING"
}
