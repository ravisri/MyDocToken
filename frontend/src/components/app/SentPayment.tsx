import type { Booking } from "@shared/bookings"

import { DetailRows } from "@/components/app/DetailRows"
import { ProfileCard } from "@/components/app/ProfileCard"
import { formatFee } from "@/lib/booking-rows"
import { formatUtr } from "@/lib/utr"
import { paymentStatusText } from "@/pages/payment-status-text"
import { useLanguageStore } from "@/stores/language-store"

type SentPaymentProps = {
  booking: Booking
  payment: NonNullable<Booking["payment"]>
  className?: string
}

/** The proof that the patient sent last. */
export function SentPayment({ booking, payment, className }: SentPaymentProps) {
  const text = paymentStatusText[useLanguageStore((state) => state.language)]

  return (
    <ProfileCard className={className}>
      <h2 className="type-heading">{text.sentTitle}</h2>
      <DetailRows
        rows={[
          { label: text.amount, value: formatFee(booking.fee) },
          {
            label: text.utr,
            value: (
              <span className="tabular-nums">{formatUtr(payment.utr)}</span>
            ),
          },
          // The server accepts no proof without one.
          { label: text.screenshot, value: text.added },
          { label: text.paidTo, value: booking.clinic.name },
        ]}
      />
    </ProfileCard>
  )
}
