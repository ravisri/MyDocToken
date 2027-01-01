import { useRef, type ReactNode } from "react"
import type { Booking } from "@shared/bookings"
import { cn } from "cn"
import { Link, useParams } from "react-router-dom"

import { useBooking } from "@/api/bookings"
import { AppButton, appButtonSizes } from "@/components/app/AppButton"
import { BookingHeader } from "@/components/app/BookingHeader"
import { BookingSummary } from "@/components/app/BookingSummary"
import { HoldTimer } from "@/components/app/HoldTimer"
import { LoadingActionBar } from "@/components/app/LoadingActionBar"
import { MessageCard } from "@/components/app/MessageCard"
import { PatientLayout } from "@/components/app/PatientLayout"
import { ProfileCard } from "@/components/app/ProfileCard"
import { TokenTicket } from "@/components/app/TokenTicket"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError } from "@/lib/api-client"
import { toBookingParams } from "@/lib/booking-choice"
import {
  formatClock,
  formatDate,
  formatDay,
  formatTimeRange,
} from "@/lib/format-session"
import { isFailed } from "@/lib/is-failed"
import { useHoldTimeLeft } from "@/lib/use-hold-time-left"
import { bookingText } from "@/pages/booking-text"
import { seatHeldText } from "@/pages/seat-held-text"
import { useLanguageStore } from "@/stores/language-store"

/** Stands in for P5 (patient details) until that page is built: shows the held seat. */
export function SeatHeldPage() {
  const { bookingId = "" } = useParams()
  const language = useLanguageStore((state) => state.language)
  const text = seatHeldText[language]
  const mainRef = useRef<HTMLElement>(null)
  const query = useBooking(bookingId)
  const booking = query.data
  const sessionPath = booking ? getSessionPath(booking) : "/doctors"

  if (booking?.status === "HELD") {
    return (
      <HeldSeat
        booking={booking}
        receivedAt={query.dataUpdatedAt}
        // The server then answers EXPIRED.
        onEnd={() => void query.refetch()}
      />
    )
  }

  function renderContent(): ReactNode {
    if (booking) {
      return (
        <MessageCard title={text.released} detail={text.releasedDetail}>
          <ButtonLink to={sessionPath}>{text.chooseAgain}</ButtonLink>
        </MessageCard>
      )
    }
    if (isNotFound(query.error)) {
      return (
        <MessageCard title={text.notFound} detail={text.notFoundDetail}>
          <ButtonLink to="/doctors">{text.seeDoctors}</ButtonLink>
        </MessageCard>
      )
    }
    if (isFailed(query)) {
      return (
        <MessageCard title={text.loadFailed} detail={text.checkInternet}>
          <AppButton
            onClick={() => {
              void query.refetch()
              // This button is about to disappear, so keep the focus on the page.
              mainRef.current?.focus()
            }}
          >
            {text.tryAgain}
          </AppButton>
        </MessageCard>
      )
    }
    return (
      <>
        <p role="status" className="sr-only">
          {text.loading}
        </p>
        <Skeleton aria-hidden className="h-80 rounded-xl" />
      </>
    )
  }

  return (
    <PatientLayout
      section="home"
      actionBar={
        !booking && !query.error && !isFailed(query) && <LoadingActionBar />
      }
    >
      <BookingHeader
        title={bookingText[language].yourBooking}
        backTo={sessionPath}
        backText={booking ? text.back : text.seeDoctors}
        backLabel={booking ? text.backTo : text.seeDoctors}
      />
      <main
        ref={mainRef}
        tabIndex={-1}
        className="mx-auto max-w-xl px-4 pt-5 pb-6 outline-none md:pt-8 md:pb-16"
      >
        {renderContent()}
      </main>
    </PatientLayout>
  )
}

type HeldSeatProps = {
  booking: Booking
  receivedAt: number
  onEnd: () => void
}

function HeldSeat({ booking, receivedAt, onEnd }: HeldSeatProps) {
  const language = useLanguageStore((state) => state.language)
  const text = seatHeldText[language]
  const shared = bookingText[language]
  const timeLeft = useHoldTimeLeft(booking, receivedAt, onEnd)

  const { session, doctor, clinic, paymentMode } = booking
  const fee = `₹${booking.fee.toLocaleString("en-IN")}`
  const day = formatDay(session.date, booking.serverDate, language)
  const sessionName = shared.session[session.type]
  const hours = formatTimeRange(session.start, session.end, language, {
    withDayPart: false,
  })

  const ticket = (
    <TokenTicket
      title={text.yourToken}
      label={text.yourToken}
      token={booking.token}
    >
      <p className="type-heading">
        {shared.about(formatClock(booking.estimatedAt, language))}
      </p>
      <p className="type-caption text-muted-foreground">
        {text.estimateNote(day, sessionName.toLowerCase())}
      </p>
    </TokenTicket>
  )
  const nextStep = <p className="type-body">{text.nextStep}</p>

  return (
    <PatientLayout
      section="home"
      actionBar={
        <>
          <HoldTimer timeLeft={timeLeft} label={text.heldFor} barFirst />
          <p className="mt-2 type-caption text-muted-foreground">
            {text.pay(fee)}
          </p>
        </>
      }
    >
      <BookingHeader
        title={text.title}
        subtitle={`${doctor.name}, ${clinic.name}`}
        step={2}
        backTo={getSessionPath(booking)}
        backText={text.back}
        backLabel={text.backTo}
      >
        {ticket}
      </BookingHeader>
      {/* P5 puts the patient form here, and on desktop this column on its right. */}
      <main className="mx-auto max-w-xl px-4 pt-6 pb-6 md:pt-8 md:pb-16">
        <div className="md:hidden">
          <ProfileCard>{nextStep}</ProfileCard>
        </div>
        <div className="hidden flex-col gap-4 md:flex">
          {ticket}
          <BookingSummary
            title={shared.yourBooking}
            header={<HoldTimer timeLeft={timeLeft} label={text.heldFor} />}
            doctorName={doctor.name}
            detail={`${clinic.name} · ${fee}`}
            rows={[
              {
                label: shared.date,
                value: formatDate(session.date, language),
              },
              {
                label: shared.sessionLabel,
                value: `${sessionName}, ${hours}`,
              },
              {
                label: shared.fee,
                value: shared.feeWithMode(fee, paymentMode),
              },
            ]}
          >
            {nextStep}
          </BookingSummary>
        </div>
      </main>
    </PatientLayout>
  )
}

type ButtonLinkProps = { to: string; children: ReactNode }

function ButtonLink({ to, children }: ButtonLinkProps) {
  return (
    <Link to={to} className={cn(buttonVariants(), appButtonSizes.default)}>
      {children}
    </Link>
  )
}

/** P4 with the same day and session chosen. */
function getSessionPath({ doctor, session }: Booking) {
  const params = toBookingParams({ date: session.date, type: session.type })
  return `/doctors/${doctor.id}/book?${params.toString()}`
}

function isNotFound(error: Error | null) {
  return (
    error instanceof ApiError &&
    ["NOT_FOUND", "FORBIDDEN", "VALIDATION"].includes(error.code)
  )
}
