import type { Booking } from "@shared/bookings"
import type { LiveQueue } from "@shared/live-queue"
import { cn } from "cn"
import { RefreshCw } from "lucide-react"

import { AppButton } from "@/components/app/AppButton"
import { QueueLine } from "@/components/app/QueueLine"
import { TokenStub } from "@/components/app/TokenStub"
import { formatClock } from "@/lib/format-session"
import { formatToken } from "@/lib/format-token"
import { getTurnText } from "@/lib/queue-advice"
import { getTokenDetails } from "@/lib/token-details"
import { liveQueueText } from "@/pages/live-queue-text"
import { useLanguageStore } from "@/stores/language-store"

type QueueTicketProps = {
  booking: Booking
  queue: LiveQueue
  isRefreshing: boolean
  /** The numbers stay, but they are old. */
  hasFailed: boolean
  onRefresh: () => void
}

/** The large ticket of P10: this patient's token, and where the queue is now. */
export function QueueTicket({
  booking,
  queue,
  isRefreshing,
  hasFailed,
  onRefresh,
}: QueueTicketProps) {
  const language = useLanguageStore((state) => state.language)
  const text = liveQueueText[language]
  const { currentToken, line, serverNow } = queue

  return (
    <section
      aria-label={text.place}
      className="overflow-hidden rounded-xl border bg-card text-card-foreground md:flex"
    >
      <TokenStub
        label={getTokenDetails(booking, language).label}
        token={booking.token}
      />
      <div className="flex min-w-0 flex-col gap-4 px-4 pt-5 pb-4 md:flex-[3_1_34rem] md:gap-5 md:px-8 md:py-6">
        <dl className="grid grid-cols-[minmax(0,1fr)_minmax(min(9.5rem,60%),1fr)] gap-3">
          <div>
            <dt className="type-caption text-muted-foreground">
              {text.withDoctor}
            </dt>
            <dd
              className={
                currentToken === null
                  ? "mt-[5px] type-heading"
                  : "type-number tabular-nums"
              }
            >
              {currentToken === null ? text.nobody : formatToken(currentToken)}
            </dd>
          </div>
          <div>
            <dt className="type-caption text-muted-foreground">
              {text.yourTurn}
            </dt>
            <dd className="mt-[5px] type-heading">
              {getTurnText(queue, language) ?? "–"}
            </dd>
          </div>
        </dl>
        {line.length > 0 && (
          <div>
            <h2 className="mb-3 type-caption text-muted-foreground">
              {text.queueNow}
            </h2>
            <QueueLine line={line} text={text} />
          </div>
        )}
        <div className="flex items-center justify-between gap-3 border-t pt-3">
          <div className="min-w-0">
            <p className="type-label">
              {text.updated(formatClock(serverNow, language))}
            </p>
            {/* Always here, so that screen readers announce the message. */}
            <p
              role="status"
              className={cn(
                "type-caption",
                hasFailed ? "text-destructive" : "text-muted-foreground"
              )}
            >
              {hasFailed ? text.refreshFailed : text.updatesItself}
            </p>
          </div>
          {/* Never disabled: that would take the focus away. */}
          <AppButton
            variant="secondary"
            aria-busy={isRefreshing}
            onClick={onRefresh}
          >
            <RefreshCw
              className={cn(
                "size-5",
                isRefreshing && "motion-safe:animate-spin"
              )}
              aria-hidden
            />
            {text.refresh}
          </AppButton>
        </div>
      </div>
    </section>
  )
}
