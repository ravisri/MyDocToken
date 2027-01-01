import type { Booking } from "@shared/bookings"

import { formatClock, formatDate } from "@/lib/format-session"
import { getTokenDetails } from "@/lib/token-details"
import { tokenText } from "@/pages/token-text"
import type { Language } from "@/stores/language-store"

/**
 * Opens the phone's share menu, or copies the text where there is none.
 * Shares words and not a link: only the person who booked can open the page.
 */
export async function shareBooking(
  booking: Booking,
  language: Language
): Promise<"shared" | "copied" | "cancelled"> {
  const text = getShareText(booking, language)
  // Some browsers have no share menu, although the type says they all do.
  if (typeof navigator.share !== "function") {
    await navigator.clipboard.writeText(text)
    return "copied"
  }
  try {
    await navigator.share({ text })
    return "shared"
  } catch (error) {
    // The person closed the share menu.
    if (error instanceof DOMException && error.name === "AbortError") {
      return "cancelled"
    }
    throw error
  }
}

/** Leaves out the age, phone number and problem. */
function getShareText(booking: Booking, language: Language): string {
  const text = tokenText[language]
  const { label, place } = getTokenDetails(booking, language)
  // Not "Today": the message may be read on another day.
  const date = formatDate(booking.session.date, language)
  const time = formatClock(booking.estimatedAt, language)

  return [
    `${label}: ${booking.token}`,
    booking.doctor.name,
    place,
    `${text.date}: ${date}`,
    `${text.yourTurn}: ${text.about(time)}`,
    `${text.bookingId}: ${booking.ref}`,
  ].join("\n")
}
