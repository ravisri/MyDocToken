import type { Booking } from "@shared/bookings"
import { CircleCheck } from "lucide-react"
import { Navigate, useParams } from "react-router-dom"

import { useBooking } from "@/api/bookings"
import { useLiveQueue } from "@/api/live-queue"
import { BookingDetails } from "@/components/app/BookingDetails"
import { BookingMessage } from "@/components/app/BookingMessage"
import { LanguageButton } from "@/components/app/LanguageButton"
import { LeaveHomeCard } from "@/components/app/LeaveHomeCard"
import { NextSteps } from "@/components/app/NextSteps"
import { PatientLayout } from "@/components/app/PatientLayout"
import { TokenBird } from "@/components/app/TokenBird"
import { TokenReceipt } from "@/components/app/TokenReceipt"
import { isFailed } from "@/lib/is-failed"
import { hasPaymentStatus, toPaymentStatusPath } from "@/lib/payment-status"
import { getLiveVisitStage, hasLiveQueue } from "@/lib/queue-stage"
import { getVisitStage, type VisitStage } from "@/lib/visit-stage"
import { tokenText } from "@/pages/token-text"
import { useLanguageStore } from "@/stores/language-store"

/** P9. The token and receipt of a confirmed booking. */
export function TokenPage() {
  const { bookingId = "" } = useParams()
  const query = useBooking(bookingId)
  const booking = query.data
  // On the day, the estimate from the booking is old. Without an answer it is still used.
  const { data: queue } = useLiveQueue(bookingId, {
    enabled: booking !== undefined && hasLiveQueue(booking),
  })

  if (booking?.status === "HELD") {
    return <Navigate to={`/bookings/${booking.id}/details`} replace />
  }
  if (booking && hasPaymentStatus(booking)) {
    return <Navigate to={toPaymentStatusPath(booking)} replace />
  }
  if (booking?.status !== "CONFIRMED" && booking?.status !== "COMPLETED") {
    return (
      <BookingMessage
        section="bookings"
        booking={booking}
        error={query.error}
        hasFailed={isFailed(query)}
        onRetry={() => void query.refetch()}
      />
    )
  }

  const liveQueue = hasLiveQueue(booking) ? queue : undefined
  const stage = getStage()
  const canStayHome = stage === "WAITING" || stage === "STARTED"

  function getStage(): VisitStage {
    if (booking?.status !== "CONFIRMED") return "OVER"
    return liveQueue ? getLiveVisitStage(liveQueue) : getVisitStage(booking)
  }

  return (
    <PatientLayout section="bookings">
      <main>
        <Hero status={booking.status} canStayHome={canStayHome} />
        {/* Moves up, so the ticket covers the lower part of the colour. */}
        <div className="relative mx-auto -mt-50 flex max-w-300 flex-col gap-4 px-4 pb-6 md:-mt-33 md:gap-6 md:px-6 md:pb-16">
          <TokenReceipt booking={booking} queue={liveQueue} />
          <div className="grid items-start gap-4 md:grid-cols-[repeat(auto-fit,minmax(20rem,1fr))] md:gap-6">
            {/* On desktop, "What to do next" comes first, as in the design. */}
            {hasLiveQueue(booking) && canStayHome && (
              <LeaveHomeCard booking={booking} />
            )}
            {stage !== "OVER" && (
              <NextSteps booking={booking} queue={liveQueue} stage={stage} />
            )}
            <div className="min-w-0 md:order-2">
              <BookingDetails booking={booking} />
            </div>
          </div>
        </div>
      </main>
    </PatientLayout>
  )
}

type HeroProps = {
  status: Booking["status"]
  /** It is not this patient's turn yet. */
  canStayHome: boolean
}

/** Coloured top area with the title and the bird. */
function Hero({ status, canStayHome }: HeroProps) {
  const text = tokenText[useLanguageStore((state) => state.language)]
  const isCompleted = status === "COMPLETED"

  return (
    <div className="rounded-b-xl bg-feather text-feather-foreground md:rounded-none">
      <div className="mx-auto max-w-300 px-4 pt-3 pb-50 md:px-6 md:pt-8 md:pb-33">
        <div className="flex items-center gap-3 md:hidden">
          <p className="grow type-heading">MyDocToken</p>
          <LanguageButton className="border-transparent px-4 max-[22rem]:[&>svg]:hidden" />
        </div>
        <div className="mt-4 flex items-end justify-between md:mt-0 md:gap-6">
          <div className="min-w-0 flex-1 pb-5 md:pb-8">
            {!isCompleted && (
              <p className="flex items-center gap-2 type-label">
                <CircleCheck className="size-5 shrink-0" aria-hidden />
                {text.done}
              </p>
            )}
            <h1 className="type-title">
              {isCompleted ? text.completedTitle : text.title}
            </h1>
            {canStayHome && (
              <p className="hidden type-body md:block">{text.subtitle}</p>
            )}
          </div>
          <TokenBird
            hasToken={false}
            className="-mb-px w-33 shrink-0 md:mr-12 md:w-50"
          />
        </div>
      </div>
    </div>
  )
}
