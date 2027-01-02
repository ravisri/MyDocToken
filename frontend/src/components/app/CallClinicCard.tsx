import { cn } from "cn"
import { Phone } from "lucide-react"

import { appButtonSizes } from "@/components/app/AppButton"
import { ProfileCard } from "@/components/app/ProfileCard"
import { buttonVariants } from "@/components/ui/button"
import { formatPhone } from "@/lib/phone"
import { paymentStatusText } from "@/pages/payment-status-text"
import { useLanguageStore } from "@/stores/language-store"

type CallClinicCardProps = {
  title: string
  detail: string
  /** null when the clinic gave none. Then the card is left out. */
  phone: string | null
  className?: string
}

/** Why and how to call the clinic. */
export function CallClinicCard({
  title,
  detail,
  phone,
  className,
}: CallClinicCardProps) {
  const text = paymentStatusText[useLanguageStore((state) => state.language)]
  if (phone === null) return null

  return (
    <ProfileCard className={className}>
      <div>
        <h2 className="type-heading">{title}</h2>
        <p className="mt-1 type-caption text-muted-foreground">{detail}</p>
        {/* A computer often cannot call, so show the number there. */}
        <p className="mt-1 hidden type-label tabular-nums md:block">
          {formatPhone(phone)}
        </p>
      </div>
      <a
        href={`tel:${phone}`}
        className={cn(
          buttonVariants({ variant: "outline" }),
          appButtonSizes.default,
          "border-input bg-card text-foreground hover:bg-accent dark:bg-card dark:hover:bg-accent"
        )}
      >
        <Phone className="size-5" aria-hidden />
        {text.call}
      </a>
    </ProfileCard>
  )
}
