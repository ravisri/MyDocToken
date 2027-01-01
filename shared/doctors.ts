export type Specialization =
  | "GENERAL"
  | "CHILDREN"
  | "WOMEN"
  | "SKIN"
  | "TEETH"
  | "EYES"
  | "BONES"
  | "ENT"

/** How the clinic takes the fee: cash at the clinic, or UPI before the visit. */
export type PaymentMode = "CLINIC" | "UPI"

export type SessionType = "MORNING" | "EVENING"

/** One area that has clinics, for example Hanamkonda in Warangal. */
export type Area = {
  name: string
  city: string
  doctorCount: number
}

/** GET /areas. The area with the most doctors comes first. */
export type AreaListResponse = {
  areas: Area[]
}

/** One card in a list of doctors. */
export type DoctorCard = {
  id: string
  name: string
  specialization: Specialization
  clinic: { id: string; name: string }
  /** null when the request had no location */
  distanceKm: number | null
  /** In rupees */
  fee: number
  paymentMode: PaymentMode
  /** null when the doctor has no session left today. Times look like "17:00". */
  today: { start: string; end: string; seatsLeft: number } | null
  /** The next day with seats. null when today still has seats, or nothing is open this week. */
  nextAvailable: { date: string; type: SessionType } | null
}

/** GET /doctors */
export type DoctorListResponse = {
  /** Today in India, like "2026-12-31". Compare dates with this, not with the phone's clock. */
  serverDate: string
  doctors: DoctorCard[]
}
