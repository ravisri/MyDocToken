import { Fragment, type ReactNode } from "react"
import type { ClinicDraft } from "@shared/clinic-draft"
import type { ClinicProfile } from "@shared/clinic-profile"

import { ClinicName } from "@/components/app/ClinicName"
import { ClinicStatusChip } from "@/components/app/ClinicStatusChip"
import { DetailRows } from "@/components/app/DetailRows"
import { formatFee } from "@/lib/booking-rows"
import { formatTimeRange, formatWeekdays } from "@/lib/format-session"
import type { ClinicStatusText } from "@/pages/clinic-status-text"
import { completeProfileText } from "@/pages/complete-profile-text"
import { startClinicText } from "@/pages/start-clinic-text"
import { useLanguageStore, type Language } from "@/stores/language-store"

type ClinicSummaryProps = {
  draft: ClinicDraft
  /** Can be unfinished after our admin sent it back. Empty parts are left out. */
  profile: ClinicProfile | null
  isSent: boolean
  text: ClinicStatusText
  /** What the owner can do with it. */
  children?: ReactNode
}

/** O3's "Your clinic": what the owner filled in on O1 and O2. */
export function ClinicSummary({
  draft,
  profile,
  isSent,
  text,
  children,
}: ClinicSummaryProps) {
  const language = useLanguageStore((state) => state.language)

  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground md:p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="type-heading">{text.yourClinic}</h2>
        <ClinicStatusChip status={isSent ? "TO_CHECK" : "DRAFT"} />
      </div>
      <ClinicName draft={draft} />
      <div className="border-t pt-2">
        <DetailRows
          rows={[
            {
              label: text.doctor,
              value: `${startClinicText[language].doctorTitle} ${draft.doctorName}`,
            },
            ...(profile ? getProfileRows(profile, text, language) : []),
          ]}
        />
      </div>
      {children}
    </section>
  )
}

function getProfileRows(
  profile: ClinicProfile,
  text: ClinicStatusText,
  language: Language
) {
  const { registrationNumber, medicalCouncil, weekdays, fee } = profile
  const sessions = [profile.morning, profile.evening].filter(
    ({ isOpen }) => isOpen
  )
  const rows: { label: string; value: ReactNode }[] = []

  if (registrationNumber) {
    const council = completeProfileText[language].councils[medicalCouncil]
    rows.push({
      label: text.registration,
      value: `${registrationNumber}, ${council}`,
    })
  }
  if (weekdays.length > 0 && sessions.length > 0) {
    rows.push({
      label: text.timings,
      value: (
        <>
          {formatWeekdays(weekdays, language, { isShort: true })}
          {sessions.map(({ start, end }) => (
            <Fragment key={start}>
              {", "}
              {/* Never breaks inside "6–9 pm". */}
              <span className="whitespace-nowrap">
                {formatTimeRange(start, end, language)}
              </span>
            </Fragment>
          ))}
        </>
      ),
    })
  }
  if (fee !== null) {
    rows.push({
      label: text.fee,
      value: text.feeWithMode(formatFee(fee), profile.paymentMode),
    })
  }
  return rows
}
