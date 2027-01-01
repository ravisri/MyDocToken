import type { Booking } from "@shared/bookings"

import { TokenTicket } from "@/components/app/TokenTicket"
import { formatClock, formatDay } from "@/lib/format-session"
import { bookingText } from "@/pages/booking-text"
import { useLanguageStore } from "@/stores/language-store"

/** The token of a booking, with its day and about when the patient is called. */
export function BookingTicket({ booking }: { booking: Booking }) {
  const language = useLanguageStore((state) => state.language)
  const text = bookingText[language]
  const { session, serverDate, estimatedAt, token } = booking
  const day = formatDay(session.date, serverDate, language)

  return (
    <TokenTicket title={text.yourToken} label={text.yourToken} token={token}>
      <p className="type-heading">
        {text.about(formatClock(estimatedAt, language))}
      </p>
      <p className="type-caption text-muted-foreground">
        {text.estimateFor(day, text.session[session.type].toLowerCase())}
      </p>
    </TokenTicket>
  )
}
