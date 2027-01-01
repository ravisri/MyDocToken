import type { Booking } from "@shared/bookings"
import { cn } from "cn"
import { ChevronRight } from "lucide-react"
import { Link } from "react-router-dom"

import { appButtonSizes } from "@/components/app/AppButton"
import { buttonVariants } from "@/components/ui/button"
import { getTokenDetails } from "@/lib/token-details"
import type { HomeText } from "@/pages/home-text"
import { useLanguageStore } from "@/stores/language-store"

type TokenTodayProps = {
  /** The next visit. */
  booking: Booking
  /** Shown as links under the ticket. */
  otherBookings: Booking[]
  text: HomeText
}

/** P1: the patient's next token, with a button to its page (P9). */
export function TokenToday({ booking, otherBookings, text }: TokenTodayProps) {
  const language = useLanguageStore((state) => state.language)
  const { doctor, clinic, patient, token } = booking
  const { day, turn } = getTokenDetails(booking, language)

  return (
    <div className="overflow-hidden rounded-lg bg-card text-card-foreground">
      <div className="relative flex items-center gap-4 bg-turn p-4 text-turn-foreground md:px-6">
        <div>
          <p className="type-label">{text.token}</p>
          <p className="type-token tabular-nums">{token}</p>
        </div>
        <div className="min-w-0 flex-1">
          <p className="type-heading">{turn}</p>
          <p className="type-body">{day}</p>
        </div>
        {/* Two notches in the colour behind the ticket. */}
        <span
          aria-hidden
          className="absolute -bottom-2.5 -left-2.5 size-5 rounded-full bg-feather"
        />
        <span
          aria-hidden
          className="absolute -right-2.5 -bottom-2.5 size-5 rounded-full bg-feather"
        />
      </div>
      <div className="flex flex-col gap-3 px-4 pt-5 pb-4 md:px-6 md:pb-6">
        <div>
          <p className="type-heading wrap-break-word">{doctor.name}</p>
          <p className="type-caption wrap-break-word text-muted-foreground">
            {[patient?.name, clinic.name].filter(Boolean).join(" · ")}
          </p>
        </div>
        <Link
          to={`/bookings/${booking.id}`}
          className={cn(
            buttonVariants(),
            appButtonSizes.default,
            "md:self-start"
          )}
        >
          {text.seeToken}
          <ChevronRight className="size-5" aria-hidden />
        </Link>
        {otherBookings.length > 0 && (
          <nav aria-label={text.moreBookings} className="border-t pt-1">
            <ul>
              {otherBookings.map((other) => (
                <li key={other.id}>
                  <OtherBookingLink booking={other} />
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </div>
  )
}

/** "Ravi’s token 12", with the day under it. */
function OtherBookingLink({ booking }: { booking: Booking }) {
  const language = useLanguageStore((state) => state.language)
  const { label, day, turn } = getTokenDetails(booking, language)

  return (
    <Link
      to={`/bookings/${booking.id}`}
      className="flex min-h-14 items-center justify-between gap-3 rounded-lg py-1 hover:text-primary"
    >
      <span className="min-w-0">
        <span className="block type-label wrap-break-word">
          {label} {booking.token}
        </span>
        <span className="block type-caption text-muted-foreground">
          {day} · {turn}
        </span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-primary" aria-hidden />
    </Link>
  )
}
