import type { MouseEventHandler, ReactNode } from "react"
import type { PaymentMode } from "@shared/doctors"
import { cn } from "cn"
import { ArrowLeft } from "lucide-react"
import { Link } from "react-router-dom"

import { PhoneHeader } from "@/components/app/PhoneHeader"
import { bookingText } from "@/pages/booking-text"
import { useLanguageStore } from "@/stores/language-store"

type BookingHeaderProps = {
  title: string
  /** Doctor and clinic. Phones only: desktop shows them in the booking card. */
  subtitle?: string
  /** Left out when there is no step to show, such as after an error. */
  step?: number
  /** Decides how many steps there are. Missing while it loads: then only their place is kept. */
  paymentMode?: PaymentMode
  backTo: string
  backText: string
  backLabel: string
  onBackClick?: MouseEventHandler<HTMLAnchorElement>
  /** Phones only: leaves room for a card that covers the lower part of the colour. */
  hasOverlap?: boolean
  /** Under the title, such as the token. Phones only. */
  children?: ReactNode
}

/** Session and patient details. With UPI also paying and sending the proof. */
const totalSteps: Record<PaymentMode, number> = { CLINIC: 2, UPI: 4 }

/** Coloured band at the top of the booking pages: back link, progress and title. */
export function BookingHeader({
  title,
  subtitle,
  step,
  paymentMode,
  backTo,
  backText,
  backLabel,
  onBackClick,
  hasOverlap = false,
  children,
}: BookingHeaderProps) {
  const language = useLanguageStore((state) => state.language)
  const total = totalSteps[paymentMode ?? "CLINIC"]

  return (
    <div className="rounded-b-xl bg-feather text-feather-foreground md:rounded-none">
      <div
        className={cn(
          "mx-auto max-w-300 px-4 pt-3 md:px-6 md:pt-2 md:pb-7",
          hasOverlap ? "pb-25" : "pb-5"
        )}
      >
        <PhoneHeader
          backTo={backTo}
          backLabel={backLabel}
          onBackClick={onBackClick}
        />
        <Link
          to={backTo}
          onClick={onBackClick}
          className="hidden min-h-(--control) items-center gap-1 rounded-lg type-label md:inline-flex"
        >
          <ArrowLeft className="size-5" aria-hidden />
          {backText}
        </Link>
        {step !== undefined && (
          <div
            className={cn(
              "mt-4 flex items-center gap-3 md:mt-0",
              !paymentMode && "invisible"
            )}
          >
            <p className="type-caption">
              {bookingText[language].step(step, total)}
            </p>
            <span
              aria-hidden
              className={cn("flex gap-1", total > 2 ? "w-40" : "w-30")}
            >
              {Array.from({ length: total }, (_, index) => (
                <span
                  key={index}
                  className={cn(
                    "h-2 flex-1 rounded-full",
                    index < step ? "bg-primary" : "bg-card"
                  )}
                />
              ))}
            </span>
          </div>
        )}
        <h1 className={cn("type-title", step === undefined && "mt-4 md:mt-0")}>
          {title}
        </h1>
        {subtitle && (
          <p className="type-body wrap-break-word md:hidden">{subtitle}</p>
        )}
        {children && <div className="mt-3 md:hidden">{children}</div>}
      </div>
    </div>
  )
}
