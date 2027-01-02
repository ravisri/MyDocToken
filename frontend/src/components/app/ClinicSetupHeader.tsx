import { cn } from "cn"

import { PhoneHeader } from "@/components/app/PhoneHeader"
import { TokenBird } from "@/components/app/TokenBird"
import { startClinicText } from "@/pages/start-clinic-text"
import { useLanguageStore } from "@/stores/language-store"

/** O1, O2 and O3. */
const TOTAL_STEPS = 3

type ClinicSetupHeaderProps = {
  step: number
  title: string
  subtitle?: string
  backTo: string
  backLabel: string
}

/**
 * Coloured band of the pages where an owner adds a clinic. The page's first card covers its
 * lower part: give the content below -mt-14 md:-mt-18.
 */
export function ClinicSetupHeader({
  step,
  title,
  subtitle,
  backTo,
  backLabel,
}: ClinicSetupHeaderProps) {
  const text = startClinicText[useLanguageStore((state) => state.language)]

  return (
    <div className="rounded-b-xl bg-feather text-feather-foreground md:rounded-none">
      <div className="mx-auto max-w-300 px-4 pt-3 pb-14 md:px-6 md:pt-8 md:pb-18">
        <PhoneHeader backTo={backTo} backLabel={backLabel} />
        <div className="mt-4 flex items-end md:mt-0 md:justify-between md:gap-6">
          <div className="min-w-0 flex-1 pb-5 md:pb-8">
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
            <h1 className="mt-2 type-title">{title}</h1>
            {subtitle && <p className="type-body">{subtitle}</p>}
          </div>
          <TokenBird className="-mr-2 -mb-px w-30 shrink-0 md:mr-12 md:w-45" />
        </div>
      </div>
    </div>
  )
}
