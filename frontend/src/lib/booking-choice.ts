import type { Booking } from "@shared/bookings"
import type {
  DayAvailability,
  SessionAvailability,
  SessionType,
} from "@shared/doctors"

/** The day and session chosen on P4. */
export type BookingChoice = { date: string; type: SessionType }

/** Reads "?date=2027-01-02&session=evening". null when the doctor has no such session. */
export function readBookingChoice(
  params: URLSearchParams,
  days: DayAvailability[]
): BookingChoice | null {
  const date = params.get("date")
  const type = params.get("session")?.toUpperCase()
  const session = days
    .find((day) => day.date === date)
    ?.sessions.find((session) => session.type === type)
  return date && session ? { date, type: session.type } : null
}

export function toBookingParams({ date, type }: BookingChoice) {
  return new URLSearchParams({ date, session: type.toLowerCase() })
}

/** The session to choose on a new day: the same part of the day if it is open. */
export function pickSession(
  sessions: SessionAvailability[],
  preferred: SessionType
): SessionAvailability | undefined {
  const open = sessions.filter(({ status }) => status === "OPEN")
  return open.find(({ type }) => type === preferred) ?? open[0]
}

/** P4 with the day and session of this booking chosen. */
export function toSessionPath({ doctor, session }: Booking): string {
  const params = toBookingParams({ date: session.date, type: session.type })
  return `/doctors/${doctor.id}/book?${params.toString()}`
}
