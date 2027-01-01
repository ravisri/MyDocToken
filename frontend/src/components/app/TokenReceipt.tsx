import type { Booking } from "@shared/bookings"

import { DirectionsLink } from "@/components/app/DirectionsLink"
import { getInitial } from "@/lib/get-initial"
import { getTokenDetails } from "@/lib/token-details"
import { tokenText } from "@/pages/token-text"
import { useLanguageStore } from "@/stores/language-store"

/**
 * The large token of P9. The tear line is under the number on phones, beside it on desktop.
 * Its two notches are circles in the colour of the page behind the ticket.
 */
export function TokenReceipt({ booking }: { booking: Booking }) {
  const language = useLanguageStore((state) => state.language)
  const text = tokenText[language]
  const { doctor, clinic, token } = booking
  const { label, place, day, turn } = getTokenDetails(booking, language)

  return (
    <section
      aria-label={text.yourToken}
      className="overflow-hidden rounded-xl border bg-card text-card-foreground md:flex"
    >
      <div className="relative flex min-w-0 flex-col justify-center border-b-2 border-dashed border-turn-foreground bg-turn px-4 pt-4 pb-5 text-center text-turn-foreground md:flex-[1_1_20.625rem] md:border-r-2 md:border-b-0 md:px-6 md:py-8">
        <p className="type-label wrap-break-word">{label}</p>
        <p className="type-token tabular-nums">{token}</p>
        <span
          aria-hidden
          className="absolute bottom-[-11px] left-[-11px] size-5 rounded-full bg-feather md:top-[-11px] md:right-[-11px] md:bottom-auto md:left-auto"
        />
        <span
          aria-hidden
          className="absolute right-[-11px] bottom-[-11px] size-5 rounded-full bg-feather md:bg-background"
        />
      </div>
      <div className="flex min-w-0 flex-col gap-4 px-4 pt-5 pb-4 md:flex-[3_1_34rem] md:gap-5 md:p-8">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-dusk type-heading text-dusk-foreground"
          >
            {getInitial(doctor.name)}
          </span>
          <div className="min-w-0">
            <p className="type-heading wrap-break-word">{doctor.name}</p>
            <p className="type-caption wrap-break-word text-muted-foreground">
              {place}
            </p>
          </div>
        </div>
        <dl className="grid max-w-105 grid-cols-2 gap-3">
          <div>
            <dt className="type-caption text-muted-foreground">{text.date}</dt>
            <dd className="type-label">{day}</dd>
          </div>
          <div>
            <dt className="type-caption text-muted-foreground">
              {text.yourTurn}
            </dt>
            <dd className="type-label">{turn}</dd>
          </div>
        </dl>
        <DirectionsLink
          clinic={clinic}
          variant="default"
          className="md:self-start"
        />
      </div>
    </section>
  )
}
