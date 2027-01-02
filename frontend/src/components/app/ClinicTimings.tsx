import { Fragment } from "react"
import type { ClinicProfile } from "@shared/clinic-profile"

import { formatTimeRange, formatWeekdays } from "@/lib/format-session"
import { useLanguageStore } from "@/stores/language-store"

type ClinicTimingsProps = Pick<
  ClinicProfile,
  "weekdays" | "morning" | "evening"
>

/** "Mon–Sat, 9 am–12 pm, 6–9 pm", from what the owner filled in on O2. */
export function ClinicTimings({
  weekdays,
  morning,
  evening,
}: ClinicTimingsProps) {
  const language = useLanguageStore((state) => state.language)

  return (
    <>
      {formatWeekdays(weekdays, language, { isShort: true })}
      {[morning, evening]
        .filter(({ isOpen }) => isOpen)
        .map(({ start, end }) => (
          <Fragment key={start}>
            {", "}
            {/* Never breaks inside "6–9 pm". */}
            <span className="whitespace-nowrap">
              {formatTimeRange(start, end, language)}
            </span>
          </Fragment>
        ))}
    </>
  )
}
