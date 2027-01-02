import { useState } from "react"
import type { ClinicBooking, PaymentMethod } from "@shared/clinic-bookings"
import { Check } from "lucide-react"

import { AppButton } from "@/components/app/AppButton"
import { PaymentPicker } from "@/components/app/PaymentPicker"
import { ProfileCard } from "@/components/app/ProfileCard"
import { formatFee } from "@/lib/booking-rows"
import { formatSentAt } from "@/lib/format-session"
import type { BookingDetailsText } from "@/pages/booking-details-text"
import { useLanguageStore } from "@/stores/language-store"

const methods: PaymentMethod[] = ["CASH", "UPI"]

type FeeCardProps = {
  booking: ClinicBooking
  isSaving: boolean
  text: BookingDetailsText
  className?: string
  onPay: (paidWith: PaymentMethod) => void
}

/** The fee of a booking: due, with a way to mark it as paid, or how it was paid. */
export function FeeCard({
  booking: { fee, paid, serverDate },
  isSaving,
  text,
  className,
  onPay,
}: FeeCardProps) {
  const language = useLanguageStore((state) => state.language)
  const [method, setMethod] = useState<PaymentMethod | null>(null)
  const [showError, setShowError] = useState(false)

  if (paid) {
    return (
      <ProfileCard className={className}>
        <div className="flex items-center gap-3">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-success-soft text-success-soft-foreground">
            <Check className="size-6" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="type-heading">{text.feePaid}</h2>
            <p className="type-caption text-muted-foreground">
              {text.paidBy[paid.with](
                formatSentAt(paid.at, serverDate, language)
              )}
            </p>
          </div>
          <p className="type-heading tabular-nums">{formatFee(fee)}</p>
        </div>
      </ProfileCard>
    )
  }

  return (
    <ProfileCard className={className}>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          if (isSaving) return
          setShowError(method === null)
          if (method !== null) return onPay(method)
          event.currentTarget
            .querySelector<HTMLInputElement>('[name="paidWith"]')
            ?.focus()
        }}
      >
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="type-heading">{text.feeDue}</h2>
            <p className="type-caption text-muted-foreground">{text.howPaid}</p>
          </div>
          <p className="type-number tabular-nums">{formatFee(fee)}</p>
        </div>
        <PaymentPicker
          name="paidWith"
          label={text.howPaid}
          isLabelHidden
          options={methods}
          optionLabels={text.payment}
          value={method}
          error={showError && method === null ? text.paymentError : undefined}
          onValueChange={setMethod}
        />
        <AppButton
          type="submit"
          // Not "disabled" while waiting: that would take the keyboard focus away.
          aria-disabled={isSaving}
          className="aria-disabled:cursor-wait aria-disabled:opacity-70"
        >
          <Check className="size-5" aria-hidden />
          {text.markPaid}
        </AppButton>
      </form>
    </ProfileCard>
  )
}
