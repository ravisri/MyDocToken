import { useId, useRef } from "react"
import type { Booking } from "@shared/bookings"
import { Send } from "lucide-react"
import { Navigate, useParams } from "react-router-dom"

import {
  useBooking,
  useSendPaymentProof,
  type PaymentProof,
} from "@/api/bookings"
import { AppButton } from "@/components/app/AppButton"
import { BookingHeader } from "@/components/app/BookingHeader"
import { BookingMessage } from "@/components/app/BookingMessage"
import { BookingSummary } from "@/components/app/BookingSummary"
import { BookingTicket } from "@/components/app/BookingTicket"
import { holdText } from "@/components/app/hold-text"
import { HoldTimer } from "@/components/app/HoldTimer"
import { MoreTimeButton } from "@/components/app/MoreTimeButton"
import { PatientLayout } from "@/components/app/PatientLayout"
import { PaymentProofForm } from "@/components/app/PaymentProofForm"
import { SeatSafeCard } from "@/components/app/SeatSafeCard"
import { ApiError } from "@/lib/api-client"
import { formatFee, getBookingRows } from "@/lib/booking-rows"
import { isFailed } from "@/lib/is-failed"
import {
  canSendProofAgain,
  hasPaymentStatus,
  toPaymentStatusPath,
} from "@/lib/payment-status"
import { useHold } from "@/lib/use-hold"
import { bookingText } from "@/pages/booking-text"
import { paymentProofText } from "@/pages/payment-proof-text"
import { paymentText } from "@/pages/payment-text"
import { useLanguageStore } from "@/stores/language-store"

/** P7. The patient sends the UTR number and a screenshot, so the clinic can find the payment. */
export function PaymentProofPage() {
  const { bookingId = "" } = useParams()
  const query = useBooking(bookingId)
  const booking = query.data

  // No patient details yet, or a clinic that takes the fee at the desk.
  if (booking?.status === "HELD" && !booking.upi) {
    return <Navigate to={`/bookings/${booking.id}/details`} replace />
  }
  // One form for all cases: when the time ends, what the patient typed stays.
  if (booking && (booking.status === "HELD" || canSendProofAgain(booking))) {
    return (
      <SendProof
        key={booking.id}
        booking={booking}
        receivedAt={query.dataUpdatedAt}
        // The server then answers EXPIRED.
        onEnd={() => void query.refetch()}
      />
    )
  }
  if (booking?.status === "CONFIRMED" || booking?.status === "COMPLETED") {
    return <Navigate to={`/bookings/${booking.id}`} replace />
  }
  // Also how the patient leaves this page after sending.
  if (booking && hasPaymentStatus(booking)) {
    return <Navigate to={toPaymentStatusPath(booking)} replace />
  }
  return (
    <BookingMessage
      section="home"
      booking={booking}
      error={query.error}
      hasFailed={isFailed(query)}
      hasActionBar
      onRetry={() => void query.refetch()}
    />
  )
}

type SendProofProps = {
  booking: Booking
  receivedAt: number
  onEnd: () => void
}

function SendProof({ booking, receivedAt, onEnd }: SendProofProps) {
  const language = useLanguageStore((state) => state.language)
  const text = paymentProofText[language]
  const formId = useId()
  const mainRef = useRef<HTMLElement>(null)
  const sendProof = useSendPaymentProof(booking)
  // After a rejection, or when the time is over, there is no timer.
  const isHeld = booking.status === "HELD"
  const isLate = booking.status === "EXPIRED"
  const hold = useHold(booking, {
    receivedAt,
    // While sending, wait for that answer: the proof may have arrived in time.
    onEnd: () => {
      if (isHeld && !sendProof.isPending) onEnd()
    },
    onExtended: () => mainRef.current?.focus({ preventScroll: true }),
  })
  const isScreenshotRefused =
    sendProof.error instanceof ApiError &&
    sendProof.error.code === "IMAGE_NOT_VALID"

  /** Removes old error messages. A request that is still running is left alone. */
  function clearFailures() {
    if (sendProof.isError) sendProof.reset()
    hold.clearProblem()
  }

  function handleSend(proof: PaymentProof) {
    if (sendProof.isPending) return
    clearFailures()
    sendProof.mutate(proof)
  }

  function handleMoreTime() {
    clearFailures()
    hold.extend()
  }

  const { doctor, clinic } = booking
  const heldFor = holdText[language].heldFor
  const moreTimeButton = <MoreTimeButton hold={hold} onClick={handleMoreTime} />
  const problem =
    sendProof.isError && !isScreenshotRefused ? text.sendFailed : hold.problem
  const problemMessage = problem && (
    <p role="alert" className="type-label text-destructive">
      {problem}
    </p>
  )
  const sendButton = (
    <AppButton
      type="submit"
      // The button is outside the form: in the phone bar, or in the booking card.
      form={formId}
      // Not "disabled" while waiting: that would take the keyboard focus away.
      aria-disabled={sendProof.isPending}
      className="min-w-46 aria-disabled:cursor-wait aria-disabled:opacity-70 max-[22rem]:grow"
    >
      <Send className="size-5" aria-hidden />
      {sendProof.isPending ? text.sending : text.send}
    </AppButton>
  )

  const back = isHeld
    ? { to: `/bookings/${booking.id}/pay`, text: text.back, label: text.backTo }
    : {
        to: toPaymentStatusPath(booking),
        text: text.backStatus,
        label: text.backToStatus,
      }

  return (
    <PatientLayout
      section="home"
      actionBar={
        <div className="flex flex-col gap-2">
          {problemMessage}
          {isHeld ? (
            <HoldTimer timeLeft={hold.timeLeft} label={heldFor} barFirst>
              {sendButton}
            </HoldTimer>
          ) : (
            sendButton
          )}
          {hold.canAskMoreTime && <div>{moreTimeButton}</div>}
        </div>
      }
    >
      <BookingHeader
        title={text.title}
        subtitle={text.subtitle(formatFee(booking.fee), clinic.name)}
        step={4}
        paymentMode={booking.paymentMode}
        backTo={back.to}
        backText={back.text}
        backLabel={back.label}
        hasOverlap
      />
      <p role="status" className="sr-only">
        {isHeld && hold.announcement}
        {isLate && `${text.lateTitle}. ${text.lateDetail}`}
      </p>
      <main
        ref={mainRef}
        tabIndex={-1}
        className="relative mx-auto -mt-21 grid max-w-300 gap-4 px-4 pb-6 outline-none md:mt-0 md:gap-6 md:px-6 md:pt-8 md:pb-16 lg:grid-cols-[minmax(0,1fr)_23.75rem] lg:items-start"
      >
        <div className="flex min-w-0 flex-col gap-4 md:gap-6">
          {isLate && (
            <section className="rounded-xl bg-warning-soft p-4 text-warning-soft-foreground md:px-6">
              <h2 className="type-heading">{text.lateTitle}</h2>
              <p className="mt-1 type-body">{text.lateDetail}</p>
            </section>
          )}
          <PaymentProofForm
            id={formId}
            fee={booking.fee}
            isScreenshotRefused={isScreenshotRefused}
            onChange={clearFailures}
            onSend={handleSend}
          />
          {isHeld && <SeatSafeCard />}
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          {!isLate && (
            <BookingTicket
              booking={booking}
              label={paymentText[language].keptForYou}
            />
          )}
          <div className="hidden md:block">
            <BookingSummary
              title={bookingText[language].yourBooking}
              header={
                isHeld && (
                  <HoldTimer timeLeft={hold.timeLeft} label={heldFor}>
                    {moreTimeButton}
                  </HoldTimer>
                )
              }
              doctorName={doctor.name}
              detail={clinic.name}
              rows={getBookingRows(booking, language)}
            >
              {problemMessage}
              {sendButton}
            </BookingSummary>
          </div>
        </div>
      </main>
    </PatientLayout>
  )
}
