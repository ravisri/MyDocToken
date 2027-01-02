import type { ReactNode } from "react"
import { cn } from "cn"
import { ArrowLeft } from "lucide-react"
import { Link } from "react-router-dom"

import { PhoneHeader } from "@/components/app/PhoneHeader"
import { TokenBird } from "@/components/app/TokenBird"
import { startClinicText } from "@/pages/start-clinic-text"
import { useLanguageStore } from "@/stores/language-store"

/** O1, O2 and O3. */
const TOTAL_STEPS = 3

type ClinicSetupHeaderProps = {
  /** Left out when the page is not one of the steps. */
  step?: number
  /** Where the clinic stands, above the title. */
  status?: ReactNode
  title: string
  subtitle?: string
  backTo: string
  backLabel: string
  /** false for bad news. */
  hasBird?: boolean
  /** Also shows the back link on desktop, with these words. */
  desktopBackLabel?: string
}

/**
 * Coloured band of the pages where an owner adds a clinic. The page's first card covers its
 * lower part: give the content below -mt-14 md:-mt-18.
 */
export function ClinicSetupHeader({
  step,
  status,
  title,
  subtitle,
  backTo,
  backLabel,
  hasBird = true,
  desktopBackLabel,
}: ClinicSetupHeaderProps) {
  const text = startClinicText[useLanguageStore((state) => state.language)]
  const hasStatus = status !== undefined

  return (
    <div className="rounded-b-xl bg-feather text-feather-foreground md:rounded-none">
      <div
        className={cn(
          "mx-auto max-w-300 px-4 pt-3 pb-14 md:px-6 md:pb-18",
          desktopBackLabel ? "md:pt-5" : hasStatus ? "md:pt-7" : "md:pt-8"
        )}
      >
        <PhoneHeader backTo={backTo} backLabel={backLabel} />
        <div className="mt-4 flex items-end md:mt-0 md:justify-between md:gap-6">
          <div
            className={cn(
              "min-w-0 flex-1 pb-5",
              desktopBackLabel || hasStatus ? "md:pb-7" : "md:pb-8"
            )}
          >
            {desktopBackLabel && (
              <Link
                to={backTo}
                className="hidden min-h-(--control) items-center gap-1 type-label md:inline-flex"
              >
                <ArrowLeft className="size-5" aria-hidden />
                {desktopBackLabel}
              </Link>
            )}
            {step !== undefined && (
              <div className="flex items-center gap-3">
                <p className="shrink-0 type-caption">
                  {text.step(step, TOTAL_STEPS)}
                </p>
                <span aria-hidden className="flex max-w-30 flex-1 gap-1">
                  {Array.from({ length: TOTAL_STEPS }, (_, index) => (
                    <span
                      key={index}
                      className={cn(
                        "h-1.5 flex-1 rounded-full",
                        index < step ? "bg-primary" : "bg-card"
                      )}
                    />
                  ))}
                </span>
              </div>
            )}
            {hasStatus && <p className="mt-2 flex">{status}</p>}
            <h1 className="mt-2 type-title">{title}</h1>
            {subtitle && <p className="type-body">{subtitle}</p>}
          </div>
          {hasBird && (
            <TokenBird
              className={cn(
                "-mr-2 -mb-px shrink-0 md:mr-12",
                hasStatus ? "w-28" : "w-30",
                desktopBackLabel ? "md:w-40" : "md:w-45"
              )}
            />
          )}
        </div>
      </div>
    </div>
  )
}
