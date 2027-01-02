import type { DoctorQueuePatient } from "./doctor-queue.js"
import type { QueueStatus } from "./queue.js"

/** Both sides check a record with these. The database has the same numbers in schema.ts. */
export const VISIT_LIMITS = {
  weightKg: { min: 1, max: 250 },
  bpUpper: { min: 40, max: 260 },
  bpLower: { min: 20, max: 200 },
  /** Characters */
  notes: 2000,
} as const

/** What the doctor wrote about one visit. null when it was not measured or written. */
export type VisitRecord = {
  weightKg: number | null
  /** Blood pressure: both numbers or none. */
  bpUpper: number | null
  bpLower: number | null
  notes: string | null
}

export type PastVisit = {
  bookingId: string
  /** Like "2026-11-14" */
  date: string
  /** null when it was the doctor who is asking. */
  doctorName: string | null
  /** null when nothing was saved. */
  record: VisitRecord | null
}

/** GET /clinics/:clinicId/visits/:bookingId. Only for the doctor of the session. */
export type VisitResponse = {
  patient: DoctorQueuePatient & {
    /** What the patient wrote when they booked. */
    note: string | null
  }
  queueStatus: QueueStatus
  sessionId: string
  /** Day of the session, like "2026-12-31". */
  date: string
  record: VisitRecord | null
  /** ISO format. null when nothing was saved yet. */
  savedAt: string | null
  /** On the day of the session, while the patient is with the doctor or after that. */
  canEdit: boolean
  /** Completed visits of the same person at this clinic, the latest first. */
  pastVisits: PastVisit[]
  /** Today in India. */
  serverDate: string
}

/** PUT /clinics/:clinicId/visits/:bookingId. Replaces the record. At least one value is needed. */
export type SaveVisitRequest = VisitRecord

/** Answer to saving. ISO format. */
export type SavedVisit = { savedAt: string }
