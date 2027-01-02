import type { AdminClinicStatus } from "./admin-clinics.js"
import type { ClinicDraft } from "./clinic-draft.js"
import type { ClinicSession, MedicalCouncil } from "./clinic-profile.js"
import type { PaymentMode, Specialization } from "./doctors.js"

/** What the owner must correct. In the order of A3. Both sides show it in their own words. */
export const sentBackReasons = [
  "CERTIFICATE_UNCLEAR",
  "REGISTRATION_WRONG",
  "UPI_NAME_DIFFERENT",
  "ADDRESS_INCOMPLETE",
] as const
export type SentBackReason = (typeof sentBackReasons)[number]

/** Why patients never see a clinic. In the order of A3. */
export const blockReasons = ["CERTIFICATE_FAKE", "CLINIC_NOT_FOUND", "NOT_A_DOCTOR"] as const
export type BlockReason = (typeof blockReasons)[number]

/**
 * GET /admin/clinics/:id. What the owner sent. A clinic that was added without O1 and O2 has only
 * the parts we know: the others are null.
 */
export type ClinicReviewResponse = {
  status: AdminClinicStatus
  /** When it was sent, verified, sent back or blocked. */
  since: string | null
  /** Only while it waits. Every decision sends it back, so that nobody decides about an older version. */
  sentAt: string | null
  sentBackReason: SentBackReason | null
  blockedReason: BlockReason | null
  name: string
  address: string | null
  area: string
  city: string
  location: ClinicDraft["location"]
  /** Only digits, without +91. */
  phone: string | null
  doctors: {
    /** With "Dr." */
    name: string
    specialization: Specialization | null
    registrationNumber: string | null
    medicalCouncil: MedicalCouncil | null
    /** Whole rupees */
    fee: number | null
  }[]
  timings: { weekdays: number[]; morning: ClinicSession; evening: ClinicSession } | null
  paymentMode: PaymentMode | null
  /** null when patients pay at the clinic. */
  upiId: string | null
  certificate: { name: string; isPdf: boolean } | null
  /** Today in India, like "2026-12-31". */
  serverDate: string
}

/** POST /admin/clinics/:id/verify */
export type VerifyClinicRequest = { sentAt: string }
/** POST /admin/clinics/:id/send-back */
export type SendBackClinicRequest = { sentAt: string; reason: SentBackReason }
/** POST /admin/clinics/:id/block */
export type BlockClinicRequest = { sentAt: string; reason: BlockReason }
