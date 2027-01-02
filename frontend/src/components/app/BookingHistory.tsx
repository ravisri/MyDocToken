import type { BookingHistoryItem, ClinicBooking } from "@shared/clinic-bookings"
import {
  CalendarClock,
  Check,
  Pencil,
  Stethoscope,
  Ticket,
  Undo2,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react"

import { ProfileCard } from "@/components/app/ProfileCard"
import { StepList } from "@/components/app/StepList"
import { formatFee } from "@/lib/booking-rows"
import { formatDate, formatSentAt } from "@/lib/format-session"
import { formatToken } from "@/lib/format-token"
import { getFirstName } from "@/lib/get-first-name"
import type { BookingDetailsText } from "@/pages/booking-details-text"
import { useLanguageStore } from "@/stores/language-store"

const icons: Record<BookingHistoryItem["type"], LucideIcon> = {
  BOOKED: Ticket,
  TOKEN_GIVEN: Ticket,
  CHECKED_IN: Check,
  WITH_DOCTOR: Stethoscope,
  SKIPPED: Undo2,
  RETURNED: Check,
  NO_SHOW: X,
  DONE: Check,
  PAID: Wallet,
  EDITED: Pencil,
  MOVED: CalendarClock,
  CANCELLED: X,
}

type BookingHistoryProps = {
  booking: ClinicBooking
  text: BookingDetailsText
  className?: string
}

/** What happened to a booking, when, and who did it. */
export function BookingHistory({
  booking: { history, fee, paid, serverDate },
  text,
  className,
}: BookingHistoryProps) {
  const language = useLanguageStore((state) => state.language)

  function getTitle({ type, token, movedFrom }: BookingHistoryItem) {
    if (type === "PAID") {
      return text.paidEvent[paid?.with ?? "CASH"](formatFee(fee))
    }
    if (type !== "MOVED") return text.events[type](formatToken(token))
    return movedFrom
      ? text.movedFrom(
          formatDate(movedFrom.date, language),
          formatToken(movedFrom.token)
        )
      : text.moved
  }

  return (
    <ProfileCard className={className}>
      <h2 className="type-heading">{text.history}</h2>
      <StepList
        steps={history.map((item) => ({
          icon: icons[item.type],
          title: getTitle(item),
          detail: [
            formatSentAt(item.at, serverDate, language),
            item.staffName !== null && getFirstName(item.staffName),
          ]
            .filter(Boolean)
            .join(", "),
          tone: item.type === "PAID" ? "done" : undefined,
        }))}
      />
    </ProfileCard>
  )
}
