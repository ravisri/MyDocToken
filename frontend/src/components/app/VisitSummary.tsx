import type { VisitResponse } from "@shared/visits"

import { DetailRows } from "@/components/app/DetailRows"
import { ProfileCard } from "@/components/app/ProfileCard"
import { formatVisitDate } from "@/lib/format-session"
import type { VisitRecordText } from "@/pages/visit-record-text"
import { useLanguageStore } from "@/stores/language-store"

type VisitSummaryProps = {
  visit: VisitResponse
  text: VisitRecordText
  className?: string
}

/** In place of the form, when the record cannot be changed: the saved values, and why. */
export function VisitSummary({
  visit: { record, date, serverDate },
  text,
  className,
}: VisitSummaryProps) {
  const language = useLanguageStore((state) => state.language)
  const isToday = date === serverDate

  const rows = [
    {
      label: text.weight,
      value: record?.weightKg != null && `${record.weightKg} ${text.kg}`,
    },
    {
      label: text.bp,
      value: record?.bpUpper != null && `${record.bpUpper}/${record.bpLower}`,
    },
  ].flatMap(({ label, value }) => (value ? [{ label, value }] : []))

  return (
    <ProfileCard className={className}>
      <h2 className="type-heading">
        {isToday
          ? text.today
          : text.visitOn(formatVisitDate(date, serverDate, language))}
      </h2>
      {rows.length > 0 && <DetailRows rows={rows} />}
      {record?.notes && (
        <div>
          <h3 className="type-label">{text.notes}</h3>
          <p className="type-body wrap-anywhere whitespace-pre-line">
            {record.notes}
          </p>
        </div>
      )}
      {!record && <p className="type-body">{text.noRecord}.</p>}
      <p className="type-caption text-muted-foreground">
        {isToday ? text.notWithYou : text.dayIsOver}
      </p>
    </ProfileCard>
  )
}
