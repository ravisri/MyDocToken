import type { SessionType } from "./doctors.js"

/** Where a confirmed patient stands on the day. See "Status models" in docs/app-analysis.md. */
export type QueueStatus =
  | "NOT_ARRIVED"
  | "CHECKED_IN"
  | "WITH_DOCTOR"
  | "SKIPPED"
  | "RETURNED"
  | "NO_SHOW"
  | "DONE"

/** Someone who was skipped and comes back is called after this many other patients. */
export const TURNS_AFTER_RETURN = 2

/** One of today's sessions. Times look like "17:00". */
export type QueueSession = {
  id: string
  doctorName: string
  type: SessionType
  start: string
  end: string
}

/** What the reception sees in the list. Phone, problem and note are left out on purpose. */
export type QueuePatient = {
  bookingId: string
  /** Below zero for an emergency without a token: -1 is shown as "E1". */
  token: number
  name: string | null
  age: number | null
  /** Added at the desk, without an account. */
  isWalkIn: boolean
  status: Exclude<QueueStatus, "DONE">
  /** ISO format. The estimate from when they booked. */
  estimatedAt: string
  /** In rupees, when it is not paid yet. */
  feeDue: number | null
  /** How many are called before this patient. null when they are not waiting. */
  callsBefore: number | null
}

/**
 * GET /clinics/:clinicId/queue?sessionId=. Without a session: the one that runs now, else the
 * next one today, else the last one.
 */
export type ClinicQueueResponse = {
  /** All of today, the earliest first. Empty when no doctor comes today. */
  sessions: QueueSession[]
  /** The session of this answer. null only when there are no sessions. */
  sessionId: string | null
  /** In the order to show them. Patients who were seen are only counted. */
  patients: QueuePatient[]
  nextToken: number | null
  /** Emergencies that were seen before the reception added who they are. */
  withoutDetails: { bookingId: string; token: number; name: null }[]
  counts: { waiting: number; notArrived: number; seen: number }
  /** Time of this answer. */
  serverNow: string
}

/** POST /clinics/:clinicId/bookings/:bookingId/<action> */
export type QueueAction = "check-in" | "no-show" | "return"
