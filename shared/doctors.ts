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

/** Order of the list. "tokens" puts the most tokens left today first. */
export type DoctorSort = "nearest" | "fee" | "tokens"

/** GET /doctors */
export type DoctorListResponse = {
  /** Today in India, like "2026-12-31". Compare dates with this, not with the phone's clock. */
  serverDate: string
  /** One page of the list. */
  doctors: DoctorCard[]
  /** All doctors that match the filters, on every page. */
  total: number
  /** Matches for each specialization. Ignores the chosen one, so the others keep their numbers. */
  specializationCounts: Record<Specialization, number>
  /** Area of the closest clinic within 25 km. null without a location, or when none is near. */
  nearestArea: { name: string; city: string } | null
}

/** One usual session, such as the evening from "17:00" to "20:00". */
export type DoctorTiming = { type: SessionType; start: string; end: string }

/** GET /doctors/:id. Seats change often, so they come from /doctors/:id/availability. */
export type DoctorProfile = {
  id: string
  name: string
  specialization: Specialization
  /** In rupees */
  fee: number
  paymentMode: PaymentMode
  /** false while this clinic cannot take UPI payments through the app. */
  canBookOnline: boolean
  clinic: {
    id: string
    name: string
    /** Street, without the area. null when the clinic gave none. */
    address: string | null
    area: string
    city: string
    latitude: number
    longitude: number
    isVerified: boolean
  }
  /** null when nobody has given feedback yet. The average has one decimal. */
  rating: { average: number; count: number } | null
  /** Weekdays the doctor works: 0 is Sunday. Both lists are empty when no day is planned. */
  timings: { weekdays: number[]; sessions: DoctorTiming[] }
}

/**
 * OPEN: can be booked. FULL: no seats left. CLOSED: still running, but too late to book.
 * ENDED: the time has passed.
 */
export type SessionStatus = "OPEN" | "FULL" | "CLOSED" | "ENDED"

export type SessionAvailability = DoctorTiming & {
  id: string
  status: SessionStatus
  /** capacity = confirmed + pending + held + seatsLeft */
  capacity: number
  confirmed: number
  /** UPI payment sent, not yet approved by the clinic. */
  pending: number
  /** Kept for 10 minutes while a patient fills in the details. Your own hold is not counted. */
  held: number
  seatsLeft: number
  /** The token a patient would get now, and about when it is called (ISO). null unless OPEN. */
  nextToken: number | null
  estimatedAt: string | null
}

export type DayAvailability = {
  date: string
  /** Earliest first. Empty when the doctor is not in that day. */
  sessions: SessionAvailability[]
}

/** GET /doctors/:id/availability */
export type DoctorAvailabilityResponse = {
  /** Time of this answer, in ISO format. */
  serverNow: string
  /** Today in India, like "2026-12-31". */
  serverDate: string
  /** One item for every day asked for. */
  days: DayAvailability[]
}

/** One patient's review. The name is short, such as "Suresh K.", to protect the patient. */
export type DoctorReview = {
  id: string
  patientName: string
  /** 1 to 5 */
  rating: number
  comment: string | null
  doctorReply: string | null
}

/** GET /doctors/:id/feedback. Newest first. */
export type DoctorFeedbackResponse = {
  reviews: DoctorReview[]
  /** All reviews of this doctor, on every page. */
  total: number
}
