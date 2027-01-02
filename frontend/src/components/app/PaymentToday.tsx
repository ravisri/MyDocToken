import type { Booking } from "@shared/bookings"
import { cn } from "cn"
import { ReceiptText, TicketX } from "lucide-react"
import { Link } from "react-router-dom"

import { appButtonSizes } from "@/components/app/AppButton"
import { StatusChip } from "@/components/app/StatusChip"
import { buttonVariants } from "@/components/ui/button"
import { isSeatKept, toPaymentStatusPath } from "@/lib/payment-status"
import { getTokenDetails } from "@/lib/token-details"
import { getStatusTitle, paymentStatusText } from "@/pages/payment-status-text"
import { useLanguageStore } from "@/stores/language-store"

/** P1: a UPI payment that did not give a token yet, with the way back to its page (P8). */
export function PaymentToday({ booking }: { booking: Booking }) {
  const language = useLanguageStore((state) => state.language)
  const text = paymentStatusText[language]
  const { doctor, clinic, patient, token } = booking
  const { day, turn } = getTokenDetails(booking, language)
  const hasSeat = isSeatKept(booking)

  return (
    <section
      aria-label={text.status}
      className="flex flex-col gap-3 rounded-xl border bg-card p-4 text-card-foreground md:p-6"
    >
      <div className="flex items-start gap-3">
        {hasSeat ? (
          <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-secondary type-heading text-secondary-foreground tabular-nums">
            <span className="sr-only">{text.token} </span>
            {token}
          </span>
        ) : (
          <span
            aria-hidden
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-muted"
          >
            <TicketX className="size-6" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h2 className="type-heading">{hasSeat ? `${day} · ${turn}` : day}</h2>
          {patient && (
            <p className="type-label wrap-break-word">
              {patient.name}, {patient.age}
            </p>
          )}
          <p className="type-caption wrap-break-word text-muted-foreground">
            {doctor.name}, {clinic.name}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <StatusChip status={booking.status} />
        <p className="type-caption">{getStatusTitle(booking, text)}</p>
      </div>
      <Link
        to={toPaymentStatusPath(booking)}
        className={cn(
          buttonVariants({ variant: "secondary" }),
          appButtonSizes.default,
          "md:self-start"
        )}
      >
        <ReceiptText className="size-5" aria-hidden />
        {text.status}
      </Link>
    </section>
  )
}
