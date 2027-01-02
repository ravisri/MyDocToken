import type { ClinicProfile } from "./clinic-profile.js"
import type { BlockReason, SentBackReason } from "./clinic-review.js"

/** Longest text in each box of O1. */
export const CLINIC_DRAFT_LIMITS = {
  name: 80,
  doctorName: 80,
  address: 150,
  area: 60,
  city: 60,
} as const

/** What an owner typed on O1. Only they can see it. It becomes a clinic when our admin has checked it (A3). */
export type ClinicDraft = {
  name: string
  /** The owner is also the doctor. */
  isOwnerDoctor: boolean
  /** Without "Dr.", which the page shows in front of it. */
  doctorName: string
  /** Street, without the area and town. */
  address: string
  area: string
  city: string
  /** Optional here. O2 needs it: patients find clinics near them by this. */
  location: { latitude: number; longitude: number } | null
}

/** PUT /me/clinic-draft. Creates the draft or replaces it, and answers with it. */
export type SaveClinicDraftRequest = ClinicDraft

/**
 * PUT /me/clinic-draft/profile saves what is filled in so far. POST /me/clinic-draft/send saves it
 * too, and sends the clinic for checking if nothing is missing.
 */
export type SaveClinicProfileRequest = {
  profile: ClinicProfile
  location: ClinicDraft["location"]
}

/** GET /me/clinic-draft, and the answer of every request that changes it. */
export type ClinicDraftResponse = {
  /** null when the user has not started one. Then the other values are empty too. */
  draft: ClinicDraft | null
  /** null before the first save on O2. */
  profile: ClinicProfile | null
  /** The doctor's registration certificate, without the file itself. */
  certificate: { name: string } | null
  /** When it was sent for checking. Any change after that makes it null again. */
  sentAt: string | null
  /** What our admin asks the owner to correct. Stays until the clinic is sent again. */
  sentBackReason: SentBackReason | null
  /** Set when our admin blocked it. Then, and once it is verified, nothing here can change. */
  blockedReason: BlockReason | null
  /** The clinic that was made from it, with its doctor. null until our admin has verified it. */
  verified: { clinicId: string; doctorId: string } | null
  /** Today in India, like "2026-12-31". */
  serverDate: string
  /** Patients can pay this clinic by UPI. Otherwise O2 does not offer it. */
  canUseUpi: boolean
}

/** "Dr. Imran Khan" becomes "Imran Khan". */
export function removeDoctorTitle(name: string): string {
  return name.trim().replace(/^(dr(\.|\s+|$)|డా\.|డాక్టర్\s+)\s*/i, "")
}
