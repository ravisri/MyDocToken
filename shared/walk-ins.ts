import type { QueueSession } from "./queue.js"

/** How a walk-in pays. LATER leaves the fee due. */
export type WalkInPayment = "CASH" | "UPI" | "LATER"

/** One of today's sessions, as the reception sees it when adding someone. */
export type WalkInSession = QueueSession & {
  /** Unlike online booking, OPEN lasts until the session ends. */
  status: "OPEN" | "FULL" | "ENDED"
  /** The token that the next person gets, if nobody is faster. */
  nextToken: number
  /** ISO format. About when that person is called. */
  estimatedAt: string
  seatsLeft: number
  capacity: number
  /** In rupees */
  fee: number
}

/** GET /clinics/:clinicId/walk-ins/sessions. The earliest first. Empty when no doctor comes today. */
export type WalkInSessionsResponse = { sessions: WalkInSession[] }

/** GET /clinics/:clinicId/patients?phone=. People with a token at this clinic before, newest first. */
export type KnownPatientsResponse = { patients: { name: string; age: number }[] }

/** POST /clinics/:clinicId/walk-ins. Gives the next token and checks the patient in. */
export type AddWalkInRequest = {
  sessionId: string
  /** 10 digits, without +91 */
  phone: string
  name: string
  /** In years. 0 for a baby. */
  age: number
  payment: WalkInPayment
}

/** The token that was given. Take it back with POST /clinics/:clinicId/walk-ins/:bookingId/undo. */
export type WalkIn = {
  bookingId: string
  token: number
  name: string
  /** ISO format */
  estimatedAt: string
  /** In rupees */
  fee: number
  payment: WalkInPayment
}
