import type { Booking } from "@shared/bookings"
import type { LiveQueue } from "@shared/live-queue"
import { TURNS_AFTER_RETURN } from "@shared/queue"
import { ArrowLeft, Undo2, Users } from "lucide-react"
import { Link, Navigate, useParams } from "react-router-dom"

import { useBooking } from "@/api/bookings"
import { isQueueNotOpen, useLiveQueue } from "@/api/live-queue"
import { BookingMessage } from "@/components/app/BookingMessage"
import { ClinicContactCard } from "@/components/app/ClinicContactCard"
import { PatientLayout } from "@/components/app/PatientLayout"
import { PhoneHeader } from "@/components/app/PhoneHeader"
import { ProfileCard } from "@/components/app/ProfileCard"
import { QueueAdvice } from "@/components/app/QueueAdvice"
import { QueueTicket } from "@/components/app/QueueTicket"
import { TokenBird } from "@/components/app/TokenBird"
import { isFailed } from "@/lib/is-failed"
import { getQueueAdvice } from "@/lib/queue-advice"
import { useAlertWhenDue, useQueueAlert } from "@/lib/queue-alert"
import { getQueueStage, hasLiveQueue } from "@/lib/queue-stage"
import { liveQueueText } from "@/pages/live-queue-text"
import { useLanguageStore } from "@/stores/language-store"

/** P10. Where the queue is now, and when to leave home. */
export function LiveQueuePage() {
  const { bookingId = "" } = useParams()
  const bookingQuery = useBooking(bookingId)
  const booking = bookingQuery.data
  const alert = useQueueAlert()
  const queueQuery = useLiveQueue(bookingId, {
    enabled: booking !== undefined && hasLiveQueue(booking),
    inBackground: alert.isOn,
  })
  const queue = queueQuery.data
  // An old error says nothing while a new request runs: the doctor may have taken back
  // "Complete", and then the queue is open again.
  const isClosed = isQueueNotOpen(queueQuery.error) && !queueQuery.isFetching

  // P9 knows what to show for every other booking.
  const isOtherBooking = booking !== undefined && !hasLiveQueue(booking)
  if (booking && ((isOtherBooking && !bookingQuery.isFetching) || isClosed)) {
    return <Navigate to={`/bookings/${booking.id}`} replace />
  }
  if (!booking || !queue || isOtherBooking) {
    return (
      <BookingMessage
        section="bookings"
        booking={booking}
        error={bookingQuery.error ?? queueQuery.error}
        hasFailed={
          isFailed(bookingQuery) || (!!booking && isFailed(queueQuery))
        }
        isWaiting
        onRetry={() =>
          void (booking ? queueQuery.refetch() : bookingQuery.refetch())
        }
      />
    )
  }
  return (
    <QueueContent
      booking={booking}
      queue={queue}
      alert={alert}
      isRefreshing={queueQuery.isFetching}
      hasFailed={queueQuery.isRefetchError || queueQuery.isPaused}
      onRefresh={() => void queueQuery.refetch()}
    />
  )
}

type QueueContentProps = {
  booking: Booking
  queue: LiveQueue
  alert: ReturnType<typeof useQueueAlert>
  isRefreshing: boolean
  hasFailed: boolean
  onRefresh: () => void
}

function QueueContent({
  booking,
  queue,
  alert,
  isRefreshing,
  hasFailed,
  onRefresh,
}: QueueContentProps) {
  const language = useLanguageStore((state) => state.language)
  const text = liveQueueText[language]
  const { head, title, detail } = getQueueAdvice(booking, queue, language)
  useAlertWhenDue(alert, {
    isWaiting: getQueueStage(queue) === "STAY",
    title: head,
    body: `${title}. ${detail}`,
  })

  return (
    <PatientLayout section="bookings">
      <main>
        <Hero booking={booking} head={head} />
        {/* Moves up, so the ticket covers the lower part of the colour. */}
        <div className="relative mx-auto -mt-50 flex max-w-300 flex-col gap-4 px-4 pb-6 md:-mt-33 md:gap-6 md:px-6 md:pb-16">
          <QueueTicket
            booking={booking}
            queue={queue}
            isRefreshing={isRefreshing}
            hasFailed={hasFailed}
            onRefresh={onRefresh}
          />
          <div className="grid items-start gap-4 md:grid-cols-[repeat(auto-fit,minmax(20rem,1fr))] md:gap-6">
            <QueueAdvice
              queue={queue}
              title={title}
              detail={detail}
              isAlertOn={alert.isOn}
              onTurnOn={alert.turnOn}
            />
            {/* After a no-show, they join by their number instead. */}
            {queue.status !== "NO_SHOW" && (
              <ProfileCard>
                <div className="flex gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                    <Undo2 className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="type-heading">{text.missTitle}</h2>
                    <p className="type-body">
                      {text.missDetail(TURNS_AFTER_RETURN)}
                    </p>
                  </div>
                </div>
              </ProfileCard>
            )}
            <ClinicContactCard booking={booking} />
          </div>
        </div>
      </main>
    </PatientLayout>
  )
}

/** Coloured top area: how many people are ahead. */
function Hero({ booking, head }: { booking: Booking; head: string }) {
  const text = liveQueueText[useLanguageStore((state) => state.language)]
  const back = `/bookings/${booking.id}`

  return (
    <div className="rounded-b-xl bg-feather text-feather-foreground md:rounded-none">
      <div className="mx-auto max-w-300 px-4 pt-3 pb-50 md:px-6 md:pt-5 md:pb-33">
        <PhoneHeader backTo={back} backLabel={text.backTo} />
        <div className="mt-4 flex items-end justify-between md:mt-0 md:gap-6">
          <div className="min-w-0 flex-1 pb-5 md:pb-7">
            <Link
              to={back}
              className="hidden min-h-(--control) w-fit items-center gap-1 type-label md:flex"
            >
              <ArrowLeft className="size-5 shrink-0" aria-hidden />
              {text.back}
            </Link>
            <p className="flex items-center gap-2 type-label">
              <Users className="size-5 shrink-0" aria-hidden />
              {text.liveQueue}
            </p>
            {/* Screen readers hear it only when the words change. */}
            <h1 className="type-title">
              <span role="status">{head}</span>
            </h1>
            <p className="hidden type-body md:block">
              {booking.doctor.name}, {booking.clinic.name}
            </p>
          </div>
          <TokenBird className="-mb-px w-30 shrink-0 md:mr-12 md:w-50" />
        </div>
      </div>
    </div>
  )
}
