import type { PastVisit, VisitRecord } from "@shared/visits"
import { CalendarCheck } from "lucide-react"

import { ProfileCard } from "@/components/app/ProfileCard"
import { StepList } from "@/components/app/StepList"
import { formatVisitDate } from "@/lib/format-session"
import type { VisitRecordText } from "@/pages/visit-record-text"
import { useLanguageStore } from "@/stores/language-store"

type PastVisitsProps = {
  visits: PastVisit[]
  /** An emergency without a name has no history to look for. */
  isKnown: boolean
  serverDate: string
  text: VisitRecordText
  className?: string
}

/** What the clinic's doctors wrote about this patient before, the latest first. */
export function PastVisits({
  visits,
  isKnown,
  serverDate,
  text,
  className,
}: PastVisitsProps) {
  const language = useLanguageStore((state) => state.language)

  return (
    <ProfileCard className={className}>
      <h2 className="type-heading">{text.pastVisits}</h2>
      {visits.length > 0 ? (
        <StepList
          steps={visits.map(({ date, doctorName, record }) => ({
            icon: CalendarCheck,
            title: formatVisitDate(date, serverDate, language),
            detail:
              [
                doctorName,
                record ? formatMeasures(record, text) : text.noRecord,
              ]
                .filter(Boolean)
                .join(". ") || undefined,
            body: record?.notes ?? undefined,
          }))}
        />
      ) : (
        <p className="type-body text-muted-foreground">
          {isKnown ? text.firstVisit : text.notKnown}
        </p>
      )}
    </ProfileCard>
  )
}

/** "Weight 21 kg. BP 120/80". Empty when nothing was measured. */
function formatMeasures(
  { weightKg, bpUpper, bpLower }: VisitRecord,
  text: VisitRecordText
): string {
  return [
    weightKg !== null && text.pastWeight(weightKg),
    bpUpper !== null && text.pastBp(`${bpUpper}/${bpLower}`),
  ]
    .filter(Boolean)
    .join(". ")
}
