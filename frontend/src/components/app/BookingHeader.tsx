import type { MouseEventHandler, ReactNode } from "react"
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
  backTo: string
  backText: string
  backLabel: string
  onBackClick?: MouseEventHandler<HTMLAnchorElement>
  /** Under the title, such as the token. Phones only. */
  children?: ReactNode
}

/** Choose a session, then patient details. Batch 2 adds two payment steps for UPI clinics. */
const TOTAL_STEPS = 2

/** Coloured band at the top of the booking pages: back link, progress and title. */
export function BookingHeader({
  title,
  subtitle,
  step,
  backTo,
  backText,
  backLabel,
  onBackClick,
  children,
}: BookingHeaderProps) {
  const language = useLanguageStore((state) => state.language)

  return (
    <div className="rounded-b-xl bg-feather text-feather-foreground md:rounded-none">
      <div className="mx-auto max-w-300 px-4 pt-3 pb-5 md:px-6 md:pt-2 md:pb-7">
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
          <div className="mt-4 flex items-center gap-3 md:mt-0">
            <p className="type-caption">
              {bookingText[language].step(step, TOTAL_STEPS)}
            </p>
            <span aria-hidden className="flex w-30 gap-1">
              {Array.from({ length: TOTAL_STEPS }, (_, index) => (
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
