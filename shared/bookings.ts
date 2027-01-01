import type { PaymentMode, SessionType, Specialization } from "./doctors.js"

/** See "Status models" in docs/app-analysis.md. */
export type BookingStatus =
  | "HELD"
  | "PAYMENT_PENDING"
  | "PAYMENT_REJECTED"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED"
  | "EXPIRED"
  | "RELEASED"

/** POST /bookings. Holds a seat for 10 minutes. */
export type CreateBookingRequest = { sessionId: string }

/** Answer of POST /bookings and GET /bookings/:id */
export type Booking = {
  id: string
  /** For people to read out, like "MDT-2231". */
  ref: string
  status: BookingStatus
  token: number
  /** ISO format */
  estimatedAt: string
  /** When the seat is released. Only for a booking that is or was held. */
  holdExpiresAt: string | null
  /** Time of this answer. Count down from holdExpiresAt - serverNow, not with the phone's clock. */
  serverNow: string
  /** Today in India, like "2026-12-31". */
  serverDate: string
  /** In rupees, as it was when the patient booked. */
  fee: number
  paymentMode: PaymentMode
  /** Times look like "17:00". */
  session: { id: string; date: string; type: SessionType; start: string; end: string }
  doctor: { id: string; name: string; specialization: Specialization }
  clinic: { id: string; name: string }
}
