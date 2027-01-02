import { useRef, type ReactNode } from "react"
import type { Booking } from "@shared/bookings"
import { cn } from "cn"
import { Link } from "react-router-dom"

import { AppButton, appButtonSizes } from "@/components/app/AppButton"
import { bookingMessageText } from "@/components/app/booking-message-text"
import { BookingHeader } from "@/components/app/BookingHeader"
import { BookingTicket } from "@/components/app/BookingTicket"
import { LoadingActionBar } from "@/components/app/LoadingActionBar"
import { MessageCard } from "@/components/app/MessageCard"
import { PatientLayout } from "@/components/app/PatientLayout"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError } from "@/lib/api-client"
import { toSessionPath } from "@/lib/booking-choice"
import { bookingText } from "@/pages/booking-text"
import { paymentText } from "@/pages/payment-text"
import { useLanguageStore } from "@/stores/language-store"

type BookingMessageProps = {
  section: "home" | "bookings"
  /** Missing while it loads, or when that failed. */
  booking: Booking | undefined
  error: Error | null
  /** Loading stopped without an answer. */
  hasFailed: boolean
  /** The booking is here, but the page waits for something else. */
  isWaiting?: boolean
  /** The page has a main button, so keep its place on phones while loading. */
  hasActionBar?: boolean
  onRetry: () => void
}

/** The whole page when there is no booking to show: loading, payment being checked, released, cancelled, not found or failed. */
export function BookingMessage({
  section,
  booking,
  error,
  hasFailed,
  isWaiting = false,
  hasActionBar = false,
  onRetry,
}: BookingMessageProps) {
  const language = useLanguageStore((state) => state.language)
  const text = bookingMessageText[language]
  const mainRef = useRef<HTMLElement>(null)
  const notFound = isNotFound(error)
  const isLoading = !notFound && !hasFailed && (!booking || isWaiting)
  const isChecking = booking?.status === "PAYMENT_PENDING"
  const sessionPath = booking ? toSessionPath(booking) : "/doctors"
  const back = getBack()

  function getBack() {
    // The seat is paid, so choosing another session is not the way back.
    if (isChecking) return { to: "/", text: text.home, label: text.goHome }
    if (booking) return { to: sessionPath, text: text.back, label: text.backTo }
    return { to: sessionPath, text: text.seeDoctors, label: text.seeDoctors }
  }

  function renderContent(): ReactNode {
    if (notFound) {
      return (
        <MessageCard title={text.notFound} detail={text.notFoundDetail}>
          <ButtonLink to="/doctors">{text.seeDoctors}</ButtonLink>
        </MessageCard>
      )
    }
    if (hasFailed) {
      return (
        <MessageCard title={text.loadFailed} detail={text.checkInternet}>
          <AppButton
            onClick={() => {
              onRetry()
              // This button is about to disappear, so keep the focus on the page.
              mainRef.current?.focus()
            }}
          >
            {text.tryAgain}
          </AppButton>
        </MessageCard>
      )
    }
    if (isLoading) {
      return (
        <>
          <p role="status" className="sr-only">
            {text.loading}
          </p>
          <Skeleton aria-hidden className="h-80 rounded-xl" />
        </>
      )
    }
    if (booking && isChecking) {
      return (
        <div className="flex flex-col gap-4">
          <BookingTicket
            booking={booking}
            label={paymentText[language].keptForYou}
          />
          <MessageCard title={text.checking} detail={text.checkingDetail}>
            <ButtonLink to="/">{text.goHome}</ButtonLink>
          </MessageCard>
        </div>
      )
    }
    if (booking?.status === "CANCELLED") {
      return (
        <MessageCard title={text.cancelled} detail={text.cancelledDetail}>
          <ButtonLink to="/doctors">{text.seeDoctors}</ButtonLink>
        </MessageCard>
      )
    }
    return (
      <MessageCard title={text.released} detail={text.releasedDetail}>
        <ButtonLink to={sessionPath}>{text.chooseAgain}</ButtonLink>
      </MessageCard>
    )
  }

  return (
    <PatientLayout
      section={section}
      actionBar={isLoading && hasActionBar && <LoadingActionBar />}
    >
      <BookingHeader
        title={bookingText[language].yourBooking}
        backTo={back.to}
        backText={back.text}
        backLabel={back.label}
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

type ButtonLinkProps = { to: string; children: ReactNode }

function ButtonLink({ to, children }: ButtonLinkProps) {
  return (
    <Link to={to} className={cn(buttonVariants(), appButtonSizes.default)}>
      {children}
    </Link>
  )
}

/** A badly formed ID in the address gives VALIDATION. */
function isNotFound(error: Error | null) {
  return (
    error instanceof ApiError &&
    ["NOT_FOUND", "FORBIDDEN", "VALIDATION"].includes(error.code)
  )
}
