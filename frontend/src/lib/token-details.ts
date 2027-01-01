import type { Booking } from "@shared/bookings"

import { formatFee, formatSession } from "@/lib/booking-rows"
import { formatClock, formatDayAndDate } from "@/lib/format-session"
import { getFirstName } from "@/lib/get-first-name"
import { tokenText } from "@/pages/token-text"
import type { Language } from "@/stores/language-store"

/** The words on a token. The page and the saved picture both use these, so they always match. */
export function getTokenDetails(booking: Booking, language: Language) {
  const text = tokenText[language]
  const { clinic, patient, session, serverDate } = booking

  return {
    label: patient ? text.tokenOf(getFirstName(patient.name)) : text.yourToken,
    place: [clinic.name, clinic.address, clinic.area]
      .filter(Boolean)
      .join(", "),
    day: formatDayAndDate(session.date, serverDate, language),
    turn: text.about(formatClock(booking.estimatedAt, language)),
    rows: [
      ...(patient
        ? [{ label: text.patient, value: `${patient.name}, ${patient.age}` }]
        : []),
      { label: text.session, value: formatSession(session, language) },
      { label: text.fee, value: formatFee(booking.fee) },
      { label: text.payment, value: text.paymentMode[booking.paymentMode] },
      { label: text.bookingId, value: booking.ref },
    ],
  }
}
