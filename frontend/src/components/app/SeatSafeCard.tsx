import { TokenBird } from "@/components/app/TokenBird"
import { paymentProofText } from "@/pages/payment-proof-text"
import { useLanguageStore } from "@/stores/language-store"

/** What happens after the proof is sent. */
export function SeatSafeCard() {
  const text = paymentProofText[useLanguageStore((state) => state.language)]

  return (
    <section className="flex items-end gap-2 overflow-hidden rounded-xl bg-secondary pt-4 pl-4 text-secondary-foreground md:pl-6">
      <div className="min-w-0 flex-1 pb-4">
        <h2 className="type-heading">{text.safeTitle}</h2>
        <p className="mt-1 type-caption">{text.safeDetail}</p>
      </div>
      <TokenBird className="mr-1 w-28 shrink-0" />
    </section>
  )
}
