import type { QueueStatus } from "./queue.js"

/** At most this many circles in "The queue now". */
export const LINE_LENGTH = 6

/** One circle. Only numbers: a patient never sees who the others are. */
export type QueuePoint =
  | {
      state: "DONE" | "NOW" | "WAITING" | "YOU"
      /** Below zero for an emergency without a token: -1 is shown as "E1". */
      token: number
    }
  /** More people are ahead than there are circles. */
  | { state: "MORE"; count: number }

/**
 * GET /bookings/:id/queue. Today's queue as the patient of this booking sees it. Doctor, clinic
 * and patient are in GET /bookings/:id. QUEUE_NOT_OPEN when the booking is not confirmed, already
 * completed, or not for today.
 */
export type LiveQueue = {
  status: Exclude<QueueStatus, "DONE">
  /**
   * How many go in before this patient. Does not count the one who is with the doctor now.
   * null when this patient has no place: skipped, or not there when they were called.
   */
  ahead: number | null
  /** Who is with the doctor. null when nobody is. */
  currentToken: number | null
  /** ISO format. An estimate. null when they are with the doctor, or have no place. */
  turnAt: string | null
  /** The time of the session has come, or the doctor began earlier. */
  hasStarted: boolean
  /** ISO format. When the session starts. */
  startsAt: string
  /** From the first to this patient, who is always the last. Empty when they have no place. */
  line: QueuePoint[]
  /** Time of this answer. */
  serverNow: string
}
