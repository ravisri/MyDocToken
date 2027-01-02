import type { PaymentMode, Specialization } from "./doctors.js"

/** Where the doctor is registered. */
export type MedicalCouncil = "TELANGANA" | "ANDHRA_PRADESH" | "OTHER"

/** The usual morning or evening. Keeps its times while it is closed. */
export type ClinicSession = {
  isOpen: boolean
  /** Like "09:00" */
  start: string
  end: string
  /** The most tokens it gives. null while the box is empty. */
  tokens: number | null
}

/** What an owner fills in on O2. Can be saved unfinished, so most parts can be empty. */
export type ClinicProfile = {
  registrationNumber: string
  medicalCouncil: MedicalCouncil
  specialization: Specialization | null
  /** Only digits, without +91. Patients call it. */
  phone: string
  /** 0 is Sunday. Sorted. */
  weekdays: number[]
  morning: ClinicSession
  evening: ClinicSession
  /** Whole rupees */
  fee: number | null
  paymentMode: PaymentMode
  /** Counts only when patients pay by UPI. */
  upiId: string
}

export const CLINIC_PROFILE_LIMITS = {
  registrationNumber: 40,
  tokens: 200,
  fee: 99_999,
  upiId: 100,
} as const

/** The first and last time an owner can choose, in steps of half an hour. */
export const FIRST_CLINIC_TIME = "06:00"
export const LAST_CLINIC_TIME = "22:30"

export const CERTIFICATE_TYPES = ["image/png", "image/jpeg", "image/webp", "application/pdf"]
export const CERTIFICATE_MAX_MB = 5
export const CERTIFICATE_NAME_MAX = 200

/** In the order of the page. */
const profileParts = ["location", "doctor", "timings", "payment"] as const
export type ProfilePart = (typeof profileParts)[number]

/** What is missing or wrong, in the order of the page, with the part where it is. */
const partOfProblem = {
  location: "location",
  registrationNumber: "doctor",
  specialization: "doctor",
  phone: "doctor",
  certificate: "doctor",
  weekdays: "timings",
  noSession: "timings",
  morningTimes: "timings",
  morningTokens: "timings",
  eveningTimes: "timings",
  eveningTokens: "timings",
  /** The evening starts before the morning ends. */
  overlap: "timings",
  fee: "payment",
  upiId: "payment",
} as const satisfies Record<string, ProfilePart>

export type ProfileProblem = keyof typeof partOfProblem

type ProfileToCheck = {
  profile: ClinicProfile
  hasLocation: boolean
  hasCertificate: boolean
}

/** Everything to correct before the clinic can be sent. The page and the server both use this. */
export function findProfileProblems({
  profile,
  hasLocation,
  hasCertificate,
}: ProfileToCheck): ProfileProblem[] {
  const { morning, evening } = profile
  const isWrong: Record<ProfileProblem, boolean> = {
    location: !hasLocation,
    registrationNumber: !profile.registrationNumber.trim(),
    specialization: profile.specialization === null,
    phone: !isClinicPhone(profile.phone),
    certificate: !hasCertificate,
    weekdays: profile.weekdays.length === 0,
    noSession: !morning.isOpen && !evening.isOpen,
    morningTimes: morning.isOpen && !hasValidTimes(morning),
    morningTokens: morning.isOpen && !morning.tokens,
    eveningTimes: evening.isOpen && !hasValidTimes(evening),
    eveningTokens: evening.isOpen && !evening.tokens,
    overlap:
      morning.isOpen &&
      evening.isOpen &&
      hasValidTimes(morning) &&
      hasValidTimes(evening) &&
      evening.start < morning.end,
    fee: !profile.fee,
    upiId: profile.paymentMode === "UPI" && !isUpiId(profile.upiId.trim()),
  }
  return (Object.keys(partOfProblem) as ProfileProblem[]).filter((problem) => isWrong[problem])
}

export function getPartOf(problem: ProfileProblem): ProfilePart {
  return partOfProblem[problem]
}

/** A mobile number, or a landline with its area code. */
function isClinicPhone(digits: string): boolean {
  return /^[1-9]\d{9}$/.test(digits)
}

function isUpiId(text: string): boolean {
  return /^[a-zA-Z0-9._-]{2,}@[a-zA-Z][a-zA-Z0-9]+$/.test(text)
}

function hasValidTimes({ start, end }: ClinicSession): boolean {
  return start < end
}
