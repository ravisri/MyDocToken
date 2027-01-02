import { useRef } from "react"
import type { Booking } from "@shared/bookings"
import { cn } from "cn"
import { Check, ReceiptText, Wallet } from "lucide-react"
import { Link, Navigate, useParams } from "react-router-dom"

import { useBooking } from "@/api/bookings"
import { appButtonSizes } from "@/components/app/AppButton"
import { BookingHeader } from "@/components/app/BookingHeader"
import { BookingMessage } from "@/components/app/BookingMessage"
import { BookingSummary } from "@/components/app/BookingSummary"
import { BookingTicket } from "@/components/app/BookingTicket"
import { holdText } from "@/components/app/hold-text"
import { HoldTimer } from "@/components/app/HoldTimer"
import { MoreTimeButton } from "@/components/app/MoreTimeButton"
import { PatientLayout } from "@/components/app/PatientLayout"
import { ProfileCard } from "@/components/app/ProfileCard"
import { StepList } from "@/components/app/StepList"
import { UpiPayment } from "@/components/app/UpiPayment"
import { buttonVariants } from "@/components/ui/button"
import { formatFee, getBookingRows } from "@/lib/booking-rows"
import { isFailed } from "@/lib/is-failed"
import { hasPaymentStatus, toPaymentStatusPath } from "@/lib/payment-status"
import { useHold } from "@/lib/use-hold"
import { bookingText } from "@/pages/booking-text"
import { paymentText } from "@/pages/payment-text"
import { useLanguageStore } from "@/stores/language-store"
import { usePaymentStore } from "@/stores/payment-store"

/** P6. The patient pays the clinic directly, in their own UPI app. We never see the money. */
export function PaymentPage() {
  const { bookingId = "" } = useParams()
  const query = useBooking(bookingId)
  const booking = query.data

  if (booking?.status === "HELD") {
    // No patient details yet, or a clinic that takes the fee at the desk.
    if (!booking.upi) {
      return <Navigate to={`/bookings/${booking.id}/details`} replace />
    }
    return (
      <Payment
        key={booking.id}
        booking={booking}
        upi={booking.upi}
        receivedAt={query.dataUpdatedAt}
        // The server then answers EXPIRED.
        onEnd={() => void query.refetch()}
      />
    )
  }
  if (booking?.status === "CONFIRMED" || booking?.status === "COMPLETED") {
    return <Navigate to={`/bookings/${booking.id}`} replace />
  }
  // Also when the time ends: P8 asks if the patient has already paid.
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

type PaymentProps = {
  booking: Booking
  upi: NonNullable<Booking["upi"]>
  receivedAt: number
  onEnd: () => void
}

function Payment({ booking, upi, receivedAt, onEnd }: PaymentProps) {
  const language = useLanguageStore((state) => state.language)
  const text = paymentText[language]
  const mainRef = useRef<HTMLElement>(null)
  // On phones, "I have paid" becomes the main button after this.
  const isOpened = usePaymentStore(
    (state) => state.openedBookingId === booking.id
  )
  const setOpenedBookingId = usePaymentStore(
    (state) => state.setOpenedBookingId
  )
  const hold = useHold(booking, {
    receivedAt,
    onEnd,
    onExtended: () => mainRef.current?.focus({ preventScroll: true }),
  })

  const { doctor, clinic } = booking
  const heldFor = holdText[language].heldFor
  const moreTimeButton = <MoreTimeButton hold={hold} />
  const problemMessage = hold.problem && (
    <p role="alert" className="type-label text-destructive">
      {hold.problem}
    </p>
  )

  function renderPaidLink(variant: "default" | "secondary") {
    return (
      <Link
        to={`/bookings/${booking.id}/proof`}
        className={cn(
          buttonVariants({ variant }),
          appButtonSizes.default,
          "min-w-46 max-[22rem]:grow"
        )}
      >
        <Check className="size-5" aria-hidden />
        {text.paid}
      </Link>
    )
  }

  return (
    <PatientLayout
      section="home"
      actionBar={
        <div className="flex flex-col gap-2">
          {problemMessage}
          <HoldTimer timeLeft={hold.timeLeft} label={heldFor} barFirst>
            {renderPaidLink(isOpened ? "default" : "secondary")}
          </HoldTimer>
          {hold.canAskMoreTime && <div>{moreTimeButton}</div>}
        </div>
      }
    >
      <BookingHeader
        title={text.title}
        subtitle={`${doctor.name}, ${clinic.name}`}
        step={3}
        paymentMode={booking.paymentMode}
        backTo={`/bookings/${booking.id}/details`}
        backText={text.back}
        backLabel={text.backTo}
        hasOverlap
      />
      <p role="status" className="sr-only">
        {hold.announcement}
      </p>
      <main
        ref={mainRef}
        tabIndex={-1}
        className="relative mx-auto -mt-21 grid max-w-300 gap-4 px-4 pb-6 outline-none md:mt-0 md:gap-6 md:px-6 md:pt-8 md:pb-16 lg:grid-cols-[minmax(0,1fr)_23.75rem] lg:items-start"
      >
        <div className="flex min-w-0 flex-col gap-4 md:gap-6">
          <UpiPayment
            booking={booking}
            upi={upi}
            isOpened={isOpened}
            onOpen={() => setOpenedBookingId(booking.id)}
          />
          <ProfileCard>
            <h2 className="type-heading">{text.howTitle}</h2>
            <StepList
              steps={[
                {
                  icon: Wallet,
                  title: text.pay(formatFee(booking.fee)),
                  detail: text.payDetail,
                },
                {
                  icon: ReceiptText,
                  title: text.findUtr,
                  detail: text.findUtrDetail,
                },
                {
                  icon: Check,
                  title: text.comeBack,
                  detail: text.comeBackDetail,
                },
              ]}
            />
          </ProfileCard>
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <BookingTicket booking={booking} label={text.keptForYou} />
          <p className="type-caption text-muted-foreground md:hidden">
            {text.paidLate}
          </p>
          <div className="hidden md:block">
            <BookingSummary
              title={bookingText[language].yourBooking}
              header={
                <HoldTimer timeLeft={hold.timeLeft} label={heldFor}>
                  {moreTimeButton}
                </HoldTimer>
              }
              doctorName={doctor.name}
              detail={clinic.name}
              rows={getBookingRows(booking, language)}
            >
              {problemMessage}
              {renderPaidLink("default")}
              <p className="type-caption text-muted-foreground">
                {text.paidLate}
              </p>
            </BookingSummary>
          </div>
        </div>
      </main>
    </PatientLayout>
  )
}
