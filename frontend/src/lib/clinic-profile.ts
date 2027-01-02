import type { SaveClinicProfileRequest } from "@shared/clinic-draft"
import {
  FIRST_CLINIC_TIME,
  LAST_CLINIC_TIME,
  type ClinicProfile,
  type ClinicSession,
  type ProfileProblem,
} from "@shared/clinic-profile"

import type { CompleteProfileText } from "@/pages/complete-profile-text"

const STEP_MINUTES = 30

/** The form of someone who has not saved O2 yet. */
export function getNewProfile(canUseUpi: boolean): ClinicProfile {
  return {
    registrationNumber: "",
    medicalCouncil: "TELANGANA",
    specialization: null,
    phone: "",
    weekdays: [1, 2, 3, 4, 5, 6],
    morning: { isOpen: false, start: "09:00", end: "12:00", tokens: 20 },
    evening: { isOpen: true, start: "18:00", end: "21:00", tokens: 30 },
    fee: null,
    paymentMode: canUseUpi ? "UPI" : "CLINIC",
    upiId: "",
  }
}

/** As the server saves it. */
export function cleanProfile(profile: ClinicProfile): ClinicProfile {
  return {
    ...profile,
    registrationNumber: profile.registrationNumber.trim(),
    upiId: profile.upiId.trim(),
  }
}

/** What both the page and the server save together on O2. */
export function isSameRequest(
  a: SaveClinicProfileRequest,
  b: SaveClinicProfileRequest
): boolean {
  return (
    a.profile.registrationNumber === b.profile.registrationNumber &&
    a.profile.medicalCouncil === b.profile.medicalCouncil &&
    a.profile.specialization === b.profile.specialization &&
    a.profile.phone === b.profile.phone &&
    a.profile.weekdays.join() === b.profile.weekdays.join() &&
    isSameSession(a.profile.morning, b.profile.morning) &&
    isSameSession(a.profile.evening, b.profile.evening) &&
    a.profile.fee === b.profile.fee &&
    a.profile.paymentMode === b.profile.paymentMode &&
    a.profile.upiId === b.profile.upiId &&
    a.location?.latitude === b.location?.latitude &&
    a.location?.longitude === b.location?.longitude
  )
}

function isSameSession(a: ClinicSession, b: ClinicSession) {
  return (
    a.isOpen === b.isOpen &&
    a.start === b.start &&
    a.end === b.end &&
    a.tokens === b.tokens
  )
}

/** Every half hour a clinic can open or close: "06:00", "06:30" and so on. */
export const clinicTimes = listTimes()

function listTimes(): string[] {
  const times: string[] = []
  const last = toMinutes(LAST_CLINIC_TIME)
  for (let at = toMinutes(FIRST_CLINIC_TIME); at <= last; at += STEP_MINUTES) {
    const hour = String(Math.floor(at / 60)).padStart(2, "0")
    times.push(`${hour}:${String(at % 60).padStart(2, "0")}`)
  }
  return times
}

/** About how long each patient gets. undefined when the times or tokens are not right. */
export function getMinutesEach({
  start,
  end,
  tokens,
}: ClinicSession): number | undefined {
  const minutes = toMinutes(end) - toMinutes(start)
  if (!tokens || minutes <= 0) return undefined
  return Math.max(1, Math.round(minutes / tokens))
}

function toMinutes(time: string) {
  const [hours = 0, minutes = 0] = time.split(":").map(Number)
  return hours * 60 + minutes
}

/** A typed whole number, never above the limit. null when the box is empty. */
export function toWholeNumber(typed: string, max: number): number | null {
  const digits = typed.replace(/\D/g, "").slice(0, 9)
  return digits === "" ? null : Math.min(Number(digits), max)
}

/** Where the owner corrects a problem. */
const problemFields: Record<ProfileProblem, string> = {
  location: '[data-field="location"] button',
  registrationNumber: '[name="registrationNumber"]',
  specialization: '[name="specialization"]',
  phone: '[name="phone"]',
  certificate: '[name="certificate"]',
  weekdays: '[name="weekdays"]',
  noSession: '[data-field="sessions"] [role="switch"]',
  morningTimes: '[name="morningEnd"]',
  morningTokens: '[name="morningTokens"]',
  eveningTimes: '[name="eveningEnd"]',
  eveningTokens: '[name="eveningTokens"]',
  overlap: '[name="eveningStart"]',
  fee: '[name="fee"]',
  upiId: '[name="upiId"]',
}

export function focusProblem(page: HTMLElement, problem: ProfileProblem) {
  page.querySelector<HTMLElement>(problemFields[problem])?.focus()
}

/** What each numbered part of O2 gets from the page. */
export type ProfilePartProps = {
  profile: ClinicProfile
  /** Nothing in this part is missing. */
  isReady: boolean
  /** The problems the owner should see now. */
  shownProblems: ReadonlySet<ProfileProblem>
  text: CompleteProfileText
  onProfileChange: (changes: Partial<ClinicProfile>) => void
}
