/** Longest text in each box of O1. */
export const CLINIC_DRAFT_LIMITS = {
  name: 80,
  doctorName: 80,
  address: 150,
  area: 60,
  city: 60,
} as const

/** What an owner typed on O1. Only they can see it, until the clinic is sent for checking (O2). */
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

/** GET /me/clinic-draft. null when the user has not started one. */
export type ClinicDraftResponse = { draft: ClinicDraft | null }

/** "Dr. Imran Khan" becomes "Imran Khan". */
export function removeDoctorTitle(name: string): string {
  return name.trim().replace(/^(dr(\.|\s+|$)|డా\.|డాక్టర్\s+)\s*/i, "")
}
