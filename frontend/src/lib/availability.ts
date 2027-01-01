import type {
  DoctorAvailabilityResponse,
  SessionAvailability,
} from "@shared/doctors"

/** The first session that can be booked, today or later. null when there is none. */
export function findNextOpenSession({
  days,
}: DoctorAvailabilityResponse): {
  date: string
  session: SessionAvailability
} | null {
  for (const { date, sessions } of days) {
    const session = sessions.find(({ status }) => status === "OPEN")
    if (session) return { date, session }
  }
  return null
}

/** Today's sessions, also the ones that are full or over. */
export function getTodaySessions({
  days,
  serverDate,
}: DoctorAvailabilityResponse): SessionAvailability[] {
  return days.find(({ date }) => date === serverDate)?.sessions ?? []
}
