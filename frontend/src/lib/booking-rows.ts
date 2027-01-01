import type { Booking } from "@shared/bookings"

import { formatDate, formatTimeRange } from "@/lib/format-session"
import { bookingText } from "@/pages/booking-text"
import type { Language } from "@/stores/language-store"

export function formatFee(fee: number): string {
  return `₹${fee.toLocaleString("en-IN")}`
}

/** Date, session and fee of a booking, for BookingSummary. */
export function getBookingRows(
  { session, fee, paymentMode }: Booking,
  language: Language
) {
  const text = bookingText[language]
  const hours = formatTimeRange(session.start, session.end, language, {
    withDayPart: false,
  })
  return [
    { label: text.date, value: formatDate(session.date, language) },
    {
      label: text.sessionLabel,
      value: `${text.session[session.type]}, ${hours}`,
    },
    { label: text.fee, value: text.feeWithMode(formatFee(fee), paymentMode) },
  ]
}
