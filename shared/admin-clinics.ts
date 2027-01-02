import type { Specialization } from "./doctors.js"

/**
 * Where a clinic stands for our admin. DRAFT is one that was sent back: a clinic its owner never
 * sent is private to them, and is not in the list. BLOCKED is one that patients never saw.
 */
export type AdminClinicStatus = "TO_CHECK" | "VERIFIED" | "DRAFT" | "BLOCKED"

export type AdminClinic = {
  /** Of the clinic, or of the owner's account while it is a draft. */
  id: string
  name: string
  area: string
  city: string
  /** Sorted by name, with "Dr." A draft has exactly one. */
  doctors: {
    name: string
    /** null in a draft that was sent back and then saved unfinished. */
    specialization: Specialization | null
  }[]
  status: AdminClinicStatus
  /** When it was sent, verified, sent back or blocked. null if the day it was sent back is not known. */
  since: string | null
}

/** GET /admin/clinics. To check first, the oldest at the top. Then blocked, drafts, verified. */
export type AdminClinicListResponse = {
  clinics: AdminClinic[]
  /** Today in India, like "2026-12-31". */
  serverDate: string
}
