import type { Problem } from "./bookings.js"
import type { SessionType } from "./doctors.js"
import type { QueueStatus } from "./queue.js"

/** How the clinic got a fee. */
export type PaymentMethod = "CASH" | "UPI"

/** One thing that happened to a booking. */
export type BookingHistoryItem = {
  /** TOKEN_GIVEN is for walk-ins, BOOKED for patients who booked online. */
  type: Exclude<QueueStatus, "NOT_ARRIVED"> | "TOKEN_GIVEN" | "BOOKED" | "PAID" | "EDITED" | "MOVED" | "CANCELLED"
  /** The patient's token at that moment. A move gives a new one. */
  token: number
  /** Only for MOVED: the day and token before. The date looks like "2026-12-31". */
  movedFrom: { date: string; token: number } | null
  /** ISO format */
  at: string
  /** Who did it. null when the patient did it, or when it is not known. */
  staffName: string | null
}

/**
 * GET /clinics/:clinicId/bookings/:bookingId. What the reception sees of one booking. Only for
 * bookings with a token that counts, or that had one: unpaid ones are with the payment checks.
 * The patient's note is left out on purpose.
 */
export type ClinicBooking = {
  id: string
  /** For people to read out, like "MDT-2231". */
  ref: string
  status: "CONFIRMED" | "COMPLETED" | "CANCELLED"
  token: number
  queueStatus: QueueStatus
  /** How many are called before this patient. null when they are not waiting today. */
  callsBefore: number | null
  /** ISO format. The estimate from when they booked. */
  estimatedAt: string
  /** Added at the desk, without an account. */
  isWalkIn: boolean
  /** In rupees */
  fee: number
  /** null while the fee is due. Stays after a cancellation: then the money has to go back. */
  paid: {
    /** ISO format */
    at: string
    with: PaymentMethod
  } | null
  /** The phone has 10 digits, without +91. null when it was not given. */
  patient: { name: string | null; age: number | null; phone: string | null }
  problems: Problem[]
  doctorId: string
  doctorName: string
  /** Times look like "17:00". */
  session: { id: string; date: string; type: SessionType; start: string; end: string }
  /** The latest first. */
  history: BookingHistoryItem[]
  canEdit: boolean
  canCancel: boolean
  canMove: boolean
  /** Today in India, like "2026-12-31". */
  serverDate: string
}

/** POST /clinics/:clinicId/bookings/:bookingId/mark-paid */
export type MarkPaidRequest = { paidWith: PaymentMethod }

/** PUT /clinics/:clinicId/bookings/:bookingId/patient. Changes only this booking. */
export type EditPatientRequest = {
  name: string
  /** In years. 0 for a baby. */
  age: number
  /** 10 digits, without +91 */
  phone: string
}

/**
 * POST /clinics/:clinicId/bookings/:bookingId/move. To another open session of the same doctor.
 * The booking and its payment stay, but it gets a new token.
 */
export type MoveBookingRequest = { sessionId: string }

/** Where the booking is now. */
export type MovedBooking = { date: string; token: number }

/** POST /clinics/:clinicId/bookings/:bookingId/undo. Works for a few seconds only. */
export type UndoBookingRequest = { change: "PAID" | "CANCELLED" }
