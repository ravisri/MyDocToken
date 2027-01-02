import { Check } from "lucide-react"

import { formatFee } from "@/lib/booking-rows"
import { paymentProofText } from "@/pages/payment-proof-text"
import { useLanguageStore } from "@/stores/language-store"

/** A small payment receipt that shows where the UTR number is. */
export function UtrExample({ fee }: { fee: number }) {
  const text = paymentProofText[useLanguageStore((state) => state.language)]

  return (
    <div
      role="img"
      aria-label={text.exampleLabel}
      className="rounded-lg bg-accent p-4 text-accent-foreground"
    >
      <div className="flex flex-col gap-2 rounded-md border bg-card p-3 text-card-foreground">
        <div className="flex items-center gap-3 type-label">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-success-soft text-success-soft-foreground">
            <Check className="size-4" />
          </span>
          <span className="grow">{text.examplePaid}</span>
          <span>{formatFee(fee)}</span>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 rounded-sm border-2 border-primary px-3 py-2">
          <span className="type-caption">{text.utr}</span>
          <span className="type-label tabular-nums">1234 5678 9012</span>
        </div>
      </div>
      <p className="mt-3 type-caption">{text.exampleNote}</p>
    </div>
  )
}
