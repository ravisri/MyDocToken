import type { Booking } from "@shared/bookings"

import { formatDate, formatTimeRange } from "@/lib/format-session"
import { bookingText } from "@/pages/booking-text"
import type { Language } from "@/stores/language-store"

export function formatFee(fee: number): string {
  return `₹${fee.toLocaleString("en-IN")}`
}

/** "Evening, 5–8 pm" */
export function formatSession(
  session: Booking["session"],
  language: Language
): string {
  const hours = formatTimeRange(session.start, session.end, language, {
    withDayPart: false,
  })
  return `${bookingText[language].session[session.type]}, ${hours}`
}

/** Date, session and fee of a booking, for BookingSummary. */
export function getBookingRows(
  { session, fee, paymentMode }: Booking,
  language: Language
) {
  const text = bookingText[language]
  return [
    { label: text.date, value: formatDate(session.date, language) },
    { label: text.sessionLabel, value: formatSession(session, language) },
    { label: text.fee, value: text.feeWithMode(formatFee(fee), paymentMode) },
  ]
}
