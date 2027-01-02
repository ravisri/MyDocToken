import type { ReactNode } from "react"
import type { AdminClinicStatus } from "@shared/admin-clinics"
import type { ClinicDraft } from "@shared/clinic-draft"
import type { ClinicProfile } from "@shared/clinic-profile"

import { ClinicName } from "@/components/app/ClinicName"
import { ClinicStatusChip } from "@/components/app/ClinicStatusChip"
import { ClinicTimings } from "@/components/app/ClinicTimings"
import { DetailRows } from "@/components/app/DetailRows"
import { formatFee } from "@/lib/booking-rows"

import type { ClinicStatusText } from "@/pages/clinic-status-text"
import { completeProfileText } from "@/pages/complete-profile-text"
import { startClinicText } from "@/pages/start-clinic-text"
import { useLanguageStore, type Language } from "@/stores/language-store"

type ClinicSummaryProps = {
  draft: ClinicDraft
  /** Can be unfinished after our admin sent it back. Empty parts are left out. */
  profile: ClinicProfile | null
  status: AdminClinicStatus
  text: ClinicStatusText
  /** What the owner can do with it. */
  children?: ReactNode
}

/** O3's "Your clinic": what the owner filled in on O1 and O2. */
export function ClinicSummary({
  draft,
  profile,
  status,
  text,
  children,
}: ClinicSummaryProps) {
  const language = useLanguageStore((state) => state.language)

  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground md:p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="type-heading">{text.yourClinic}</h2>
        <ClinicStatusChip status={status} />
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
  const hasSession = profile.morning.isOpen || profile.evening.isOpen
  const rows: { label: string; value: ReactNode }[] = []

  if (registrationNumber) {
    const council = completeProfileText[language].councils[medicalCouncil]
    rows.push({
      label: text.registration,
      value: `${registrationNumber}, ${council}`,
    })
  }
  if (weekdays.length > 0 && hasSession) {
    rows.push({ label: text.timings, value: <ClinicTimings {...profile} /> })
  }
  if (fee !== null) {
    rows.push({
      label: text.fee,
      value: text.feeWithMode(formatFee(fee), profile.paymentMode),
    })
  }
  return rows
}
