import type { Problem } from "./bookings.js"
import type { QueueSession } from "./queue.js"

/** What the doctor sees of a patient in a list. */
export type DoctorQueuePatient = {
  bookingId: string
  /** Below zero for an emergency without a token: -1 is shown as "E1". */
  token: number
  /** null until the reception adds the details of an emergency. */
  name: string | null
  age: number | null
  /** Empty when the patient did not say. */
  problems: Problem[]
}

/** The patient with the doctor. */
export type CurrentPatient = DoctorQueuePatient & {
  /** Called before the others as an emergency. */
  isEmergency: boolean
  /** Date of the last completed visit at this clinic, like "2026-11-14". null for a first visit. */
  lastVisit: string | null
}

/**
 * GET /clinics/:clinicId/doctor-queue?sessionId=. Only the sessions of the signed-in doctor.
 * Without a session: the one that runs now, else the next one today, else the last one.
 */
export type DoctorQueueResponse = {
  /** All of today, the earliest first. Empty when the doctor does not come today. */
  sessions: QueueSession[]
  /** The session of this answer. null only when there are no sessions. */
  sessionId: string | null
  current: CurrentPatient | null
  /** In the order they are called. */
  waiting: DoctorQueuePatient[]
  skipped: DoctorQueuePatient[]
  notArrivedTokens: number[]
  seen: number
  /** Time of this answer. */
  serverNow: string
}

/** POST /clinics/:clinicId/sessions/:sessionId/<action> */
export type CallAction = "next" | "complete" | "skip" | "emergency"

/**
 * Who the doctor saw when they pressed the button. If this is not true any more, nothing
 * changes and the answer is QUEUE_CHANGED. So pressing twice never finishes two patients.
 */
export type CallRequest = {
  /** The patient with the doctor. null when there is none. */
  currentId: string | null
  /** The patient to call. null calls nobody, or for an emergency: a new patient without a token. */
  callId: string | null
}

/** Answer to each action. */
export type Call = {
  id: string
  /** Who was called. null when nobody was. */
  token: number | null
}

/** POST /clinics/:clinicId/sessions/:sessionId/undo-call */
export type UndoCallRequest = Pick<Call, "id">
