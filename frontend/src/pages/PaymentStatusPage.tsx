import { useState } from "react"
import type { Booking } from "@shared/bookings"
import { cn } from "cn"
import {
  CalendarDays,
  Check,
  Clock,
  House,
  RefreshCw,
  Send,
  Ticket,
} from "lucide-react"
import { Link, Navigate, useParams } from "react-router-dom"

import { useBooking } from "@/api/bookings"
import { AppButton, appButtonSizes } from "@/components/app/AppButton"
import { BookingMessage } from "@/components/app/BookingMessage"
import { BookingTicket } from "@/components/app/BookingTicket"
import { CallClinicCard } from "@/components/app/CallClinicCard"
import { LanguageButton } from "@/components/app/LanguageButton"
import { PatientLayout } from "@/components/app/PatientLayout"
import { ProfileCard } from "@/components/app/ProfileCard"
import { SentPayment } from "@/components/app/SentPayment"
import { StatusChip } from "@/components/app/StatusChip"
import { StepList } from "@/components/app/StepList"
import { TokenBird } from "@/components/app/TokenBird"
import { buttonVariants } from "@/components/ui/button"
import { toSessionPath } from "@/lib/booking-choice"
import { formatClock, formatSentAt } from "@/lib/format-session"
import { isFailed } from "@/lib/is-failed"
import { hasPaymentStatus, isSeatKept } from "@/lib/payment-status"
import {
  getStatusTitle,
  paymentStatusText,
  type PaymentStatusText,
} from "@/pages/payment-status-text"
import { paymentText } from "@/pages/payment-text"
import { useLanguageStore } from "@/stores/language-store"

/** P8. What the clinic says about a UPI payment, and what the patient can do. */
export function PaymentStatusPage() {
  const { bookingId = "" } = useParams()
  const language = useLanguageStore((state) => state.language)
  const text = paymentStatusText[language]
  const query = useBooking(bookingId)
  const booking = query.data

  if (booking?.status === "HELD") {
    return <Navigate to={`/bookings/${booking.id}/pay`} replace />
  }
  // Also how the patient leaves this page when the clinic confirms the payment.
  if (booking?.status === "CONFIRMED" || booking?.status === "COMPLETED") {
    return <Navigate to={`/bookings/${booking.id}`} replace />
  }
  if (!booking || !hasPaymentStatus(booking)) {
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

  const { status, payment, clinic } = booking
  const isPending = status === "PAYMENT_PENDING"

  // On phones the two columns become one list, and the "order" classes sort the cards.
  const columnClass = "contents lg:flex lg:min-w-0 lg:flex-col lg:gap-6"

  return (
    <PatientLayout section="bookings">
      <Hero booking={booking} text={text} />
      {/* Phones: moves up, so the first card covers the lower part of the colour. */}
      <main className="relative mx-auto -mt-18 flex max-w-300 flex-col gap-4 px-4 pb-6 md:mt-0 md:gap-6 md:px-6 md:pt-8 md:pb-16 lg:grid lg:grid-cols-[minmax(0,1fr)_23.75rem] lg:items-start">
        <div className={columnClass}>
          {isPending && (
            <Progress
              booking={booking}
              text={text}
              updatedAt={query.dataUpdatedAt}
              isRefreshing={query.isFetching}
              hasFailed={query.isRefetchError || query.isPaused}
              onRefresh={async () => (await query.refetch()).dataUpdatedAt}
            />
          )}
          {status === "PAYMENT_REJECTED" && (
            <Rejected booking={booking} text={text} />
          )}
          {status === "RELEASED" && <Released booking={booking} text={text} />}
          {status === "EXPIRED" && <Expired booking={booking} text={text} />}
          {payment && (
            <SentPayment
              booking={booking}
              payment={payment}
              className="order-4"
            />
          )}
        </div>
        <div className={columnClass}>
          {isSeatKept(booking) && (
            <div className="order-1">
              <BookingTicket
                booking={booking}
                label={paymentText[language].keptForYou}
                title={text.keptToken}
                hasBorder
              />
            </div>
          )}
          {isPending && (
            <ProfileCard className="order-3">
              <div className="flex items-center gap-3">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-dusk text-dusk-foreground">
                  <House className="size-6" aria-hidden />
                </span>
                <div className="min-w-0">
                  <h2 className="type-heading">{text.closeTitle}</h2>
                  <p className="type-caption text-muted-foreground">
                    {text.closeDetail}
                  </p>
                </div>
              </div>
            </ProfileCard>
          )}
          <CallClinicCard
            title={isPending ? text.noReply : text.needHelp}
            detail={isPending ? text.noReplyDetail : text.needHelpDetail}
            phone={clinic.phone}
            // Before a proof is sent, the design shows it only on desktop.
            className={cn("order-5", !payment && "max-md:hidden")}
          />
        </div>
      </main>
    </PatientLayout>
  )
}

type PartProps = { booking: Booking; text: PaymentStatusText }

/** Coloured top area with the status and the bird. */
function Hero({ booking, text }: PartProps) {
  return (
    <div className="rounded-b-xl bg-feather text-feather-foreground md:rounded-none">
      <div className="mx-auto max-w-300 px-4 pt-3 pb-18 md:px-6 md:pt-8 md:pb-0">
        <div className="flex items-center gap-3 md:hidden">
          <p className="grow type-heading">MyDocToken</p>
          <LanguageButton className="border-transparent px-4 max-[22rem]:[&>svg]:hidden" />
        </div>
        <div className="mt-4 flex items-end justify-between md:mt-0 md:gap-6">
          {/* Read out when the clinic answers while the page is open. */}
          <div role="status" className="min-w-0 flex-1 pb-5 md:pb-10">
            <div className="flex">
              <StatusChip status={booking.status} />
            </div>
            <h1 className="mt-2 type-title">{getStatusTitle(booking, text)}</h1>
            <p className="mt-1 type-body">{getDetail(booking, text)}</p>
          </div>
          <TokenBird className="-mr-2 -mb-px w-30 shrink-0 md:mr-12 md:w-50" />
        </div>
      </div>
    </div>
  )
}

function getDetail({ status, payment }: Booking, text: PaymentStatusText) {
  if (status === "PAYMENT_PENDING") return text.pendingDetail
  if (status === "PAYMENT_REJECTED") return text.rejectedDetail
  if (status === "RELEASED") return text.releasedDetail
  return payment ? text.noSeatDetail : text.expiredDetail
}

type ProgressProps = PartProps & {
  /** When the last answer arrived. */
  updatedAt: number
  isRefreshing: boolean
  hasFailed: boolean
  /** Gives the new updatedAt. */
  onRefresh: () => Promise<number>
}

/** The clinic has the proof. The page also loads again by itself: see useBooking. */
function Progress({
  booking,
  text,
  updatedAt,
  isRefreshing,
  hasFailed,
  onRefresh,
}: ProgressProps) {
  const language = useLanguageStore((state) => state.language)
  // The answer that came from the button. A later one shows its time again.
  const [refreshedAt, setRefreshedAt] = useState<number | null>(null)
  const isFresh = refreshedAt === updatedAt

  function getNotice() {
    if (hasFailed) return text.refreshFailed
    return isFresh
      ? text.updatedNow
      : text.updatedAt(formatClock(booking.serverNow, language))
  }

  return (
    <ProfileCard className="order-2">
      <h2 className="type-heading">{text.happening}</h2>
      <StepList
        steps={[
          {
            icon: Check,
            title: text.proofSent,
            detail: booking.payment
              ? formatSentAt(
                  booking.payment.sentAt,
                  booking.serverDate,
                  language
                )
              : "",
          },
          {
            icon: Clock,
            title: text.clinicChecks,
            detail: text.now,
            tone: "now",
          },
          {
            icon: Ticket,
            title: text.tokenConfirmed,
            detail: text.youGet(booking.token),
            tone: "next",
          },
        ]}
      />
      <div className="flex items-center justify-between gap-2 border-t pt-3">
        <p className="type-caption text-muted-foreground">{getNotice()}</p>
        {/* Not for the times: they change every minute without the patient asking. */}
        <p role="status" className="sr-only">
          {(hasFailed || isFresh) && getNotice()}
        </p>
        <AppButton
          variant="secondary"
          aria-disabled={isRefreshing}
          className="shrink-0 aria-disabled:cursor-wait"
          onClick={() => {
            if (!isRefreshing) void onRefresh().then(setRefreshedAt)
          }}
        >
          <RefreshCw className="size-5" aria-hidden />
          {text.refresh}
        </AppButton>
      </div>
    </ProfileCard>
  )
}

function Rejected({ booking, text }: PartProps) {
  const language = useLanguageStore((state) => state.language)
  const reason = booking.payment?.rejection ?? "UTR_NOT_FOUND"
  const { message, advice } = text.rejections[reason]

  return (
    <ProfileCard className="order-2">
      <h2 className="type-heading">{text.messageTitle}</h2>
      <p className="rounded-lg bg-destructive-soft px-4 py-3 type-body text-destructive-soft-foreground">
        {message}
      </p>
      <p className="type-body">{advice}</p>
      {booking.holdExpiresAt && (
        <p className="type-label">
          {text.keptUntil(formatClock(booking.holdExpiresAt, language))}
        </p>
      )}
      <Link
        to={`/bookings/${booking.id}/proof`}
        className={cn(buttonVariants(), appButtonSizes.default)}
      >
        <Send className="size-5" aria-hidden />
        {text.sendAgain}
      </Link>
    </ProfileCard>
  )
}

/** Rejected twice, or the second try did not come in time. */
function Released({ booking, text }: PartProps) {
  const reason = booking.payment?.rejection ?? "UTR_NOT_FOUND"

  return (
    <ProfileCard className="order-2">
      <h2 className="type-heading">{text.messageTitle}</h2>
      <p className="rounded-lg bg-destructive-soft px-4 py-3 type-body text-destructive-soft-foreground">
        {text.rejections[reason].message}
      </p>
      <p className="type-body">{text.releasedAdvice}</p>
      <Link
        to={toSessionPath(booking)}
        className={cn(buttonVariants(), appButtonSizes.default)}
      >
        <CalendarDays className="size-5" aria-hidden />
        {text.bookAgain}
      </Link>
    </ProfileCard>
  )
}

/** The time ended before a proof came, or the proof came too late and no seat was free. */
function Expired({ booking, text }: PartProps) {
  const hasProof = booking.payment !== null
  const bookAgainLink = (
    <Link
      to={toSessionPath(booking)}
      className={cn(buttonVariants(), appButtonSizes.default)}
    >
      <CalendarDays className="size-5" aria-hidden />
      {text.bookAgain}
    </Link>
  )

  if (hasProof) {
    return (
      <ProfileCard className="order-2">
        <h2 className="type-heading">{text.noSeatNext}</h2>
        <p className="type-body">{text.askMoney}</p>
        {bookAgainLink}
      </ProfileCard>
    )
  }
  return (
    <ProfileCard className="order-2">
      <h2 className="type-heading">{text.whatNext}</h2>
      {bookAgainLink}
      <Link
        to={`/bookings/${booking.id}/proof`}
        className={cn(
          buttonVariants({ variant: "secondary" }),
          appButtonSizes.default
        )}
      >
        {text.alreadyPaid}
      </Link>
      <p className="type-caption text-muted-foreground">{text.ifPaid}</p>
    </ProfileCard>
  )
}
