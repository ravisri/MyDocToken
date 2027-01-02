import type { PaymentMode, SessionType, Specialization } from "./doctors.js"
import type { Relation } from "./family.js"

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

export type Problem = "FEVER" | "COUGH_COLD" | "PAIN" | "FOLLOW_UP"

/**
 * PUT /bookings/:id/patient. Saves who is coming. Also confirms the booking when the clinic
 * takes the fee at the desk. With UPI the seat stays held, and the patient pays next.
 */
export type SavePatientRequest = {
  /** null adds a new person, or the user themselves when relation is SELF. */
  familyMemberId: string | null
  /** Used only when familyMemberId is null. */
  relation: Relation | null
  name: string
  /** In years. 0 for a baby. */
  age: number
  /** 10 digits, without +91 */
  phone: string
  problems: Problem[]
  note: string
}

/**
 * POST /bookings/:id/payment-proof, as form data with the fields "utr" (only digits) and
 * "screenshot" (a picture). The timer stops, and the clinic checks the payment.
 */
export const UTR_LENGTH = 12
export const SCREENSHOT_TYPES = ["image/png", "image/jpeg", "image/webp"]
export const SCREENSHOT_MAX_MB = 10

/** Answer of every /bookings endpoint. */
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
  /** "I need more time" works once per hold. */
  canExtend: boolean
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
  clinic: {
    id: string
    name: string
    /** Street, without the area. null when the clinic gave none. */
    address: string | null
    area: string
    city: string
    latitude: number
    longitude: number
  }
  /** null until the patient details are saved. The problem is left out: only the clinic sees it. */
  patient: { name: string; age: number; phone: string } | null
  /**
   * The rest of what the patient typed, so that going back from the payment shows it again.
   * Only while the seat is held: later, the problem and the note are for the clinic only.
   */
  patientForm: { familyMemberId: string | null; problems: Problem[]; note: string } | null
  /** Where to pay. Only while the seat is held, and after the patient details are saved. */
  upi: { id: string; payeeName: string } | null
}

/** GET /bookings?tab=upcoming. Confirmed bookings from today on, the next visit first. At most 5. */
export type BookingListResponse = { bookings: Booking[] }
