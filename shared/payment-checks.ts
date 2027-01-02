import type { PaymentRejection } from "./bookings.js"
import type { SessionType } from "./doctors.js"

/** How long staff can take back a decision. */
export const UNDO_SECONDS = 10

/** A payment proof that waits for the clinic's answer. */
export type PaymentCheck = {
  /** ID of the proof. */
  id: string
  /** Like "MDT-2231". */
  ref: string
  token: number
  /** What the patient had to pay, in rupees. */
  fee: number
  patientName: string
  doctorName: string
  /** Times look like "17:00". */
  session: { date: string; type: SessionType; start: string; end: string }
  /** Only digits. */
  utr: string
  /** ISO format */
  sentAt: string
  /** The clinic rejected the first one. Another rejection releases the seat. */
  isSecondTry: boolean
  /** Another booking of this clinic with the same UTR. One payment cannot pay for both. */
  sameUtr: { ref: string; token: number; date: string } | null
}

/** GET /clinics/:clinicId/payment-proofs?status=pending. The one that waits longest comes first. */
export type PaymentCheckListResponse = {
  checks: PaymentCheck[]
  /** Time of this answer. Waiting times count from it, not from the clinic's own clock. */
  serverNow: string
  /** Today in India, like "2026-12-31". */
  serverDate: string
}

/** POST /clinics/:clinicId/payment-proofs/:proofId/reject */
export type RejectPaymentRequest = { reason: PaymentRejection }
