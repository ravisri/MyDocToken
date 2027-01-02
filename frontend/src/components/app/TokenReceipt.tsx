import type { Booking } from "@shared/bookings"
import type { LiveQueue } from "@shared/live-queue"
import { cn } from "cn"
import { Users } from "lucide-react"
import { Link } from "react-router-dom"

import { appButtonSizes } from "@/components/app/AppButton"
import { DirectionsLink } from "@/components/app/DirectionsLink"
import { TokenStub } from "@/components/app/TokenStub"
import { buttonVariants } from "@/components/ui/button"
import { getInitial } from "@/lib/get-initial"
import { getTurnText } from "@/lib/queue-advice"
import { hasLiveQueue, toLiveQueuePath } from "@/lib/queue-stage"
import { getTokenDetails } from "@/lib/token-details"
import { tokenText } from "@/pages/token-text"
import { useLanguageStore } from "@/stores/language-store"

/** The large token of P9. On the day of the visit, its main button opens the live queue. */
export function TokenReceipt({
  booking,
  queue,
}: {
  booking: Booking
  /** Shows its time of the turn in place of the one from the booking. */
  queue: LiveQueue | undefined
}) {
  const language = useLanguageStore((state) => state.language)
  const text = tokenText[language]
  const { doctor, clinic, token } = booking
  const { label, place, day, turn } = getTokenDetails(booking, language)

  return (
    <section
      aria-label={text.yourToken}
      className="overflow-hidden rounded-xl border bg-card text-card-foreground md:flex"
    >
      <TokenStub label={label} token={token} />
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
            <dd className="type-label">
              {queue ? (getTurnText(queue, language) ?? "–") : turn}
            </dd>
          </div>
        </dl>
        {hasLiveQueue(booking) ? (
          <div className="flex flex-col gap-3 md:flex-row md:flex-wrap">
            <Link
              to={toLiveQueuePath(booking)}
              className={cn(buttonVariants(), appButtonSizes.default)}
            >
              <Users className="size-5" aria-hidden />
              {text.seeQueue}
            </Link>
            {/* On phones, P10 has it. */}
            <DirectionsLink
              clinic={clinic}
              variant="secondary"
              className="max-md:hidden"
            />
          </div>
        ) : (
          <DirectionsLink
            clinic={clinic}
            variant="default"
            className="md:self-start"
          />
        )}
      </div>
    </section>
  )
}
