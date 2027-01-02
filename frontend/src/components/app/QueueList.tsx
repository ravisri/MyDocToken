import type { QueuePatient } from "@shared/queue"

import { PatientLink } from "@/components/app/PatientLink"
import {
  QueueActions,
  type QueueActionsProps,
} from "@/components/app/QueueActions"
import { FeeDueChip, QueueStatusChip } from "@/components/app/QueueChips"
import { formatShortClock } from "@/lib/format-session"
import { formatToken } from "@/lib/format-token"
import type { TodayQueueText } from "@/pages/today-queue-text"
import { useLanguageStore, type Language } from "@/stores/language-store"

type QueueListProps = Omit<QueueActionsProps, "patient" | "isCompact"> & {
  patients: QueuePatient[]
}

/** The queue as cards, where the table does not fit. */
export function QueueList({ patients, ...actionProps }: QueueListProps) {
  const language = useLanguageStore((state) => state.language)
  const { text } = actionProps

  return (
    <ul className="grid gap-2 lg:grid-cols-2 lg:gap-3">
      {patients.map((patient) => (
        <li
          key={patient.bookingId}
          data-booking={patient.bookingId}
          tabIndex={-1}
          className="flex flex-col gap-3 rounded-lg border bg-card px-4 py-3 text-card-foreground"
        >
          <div className="flex items-center gap-3">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary type-heading text-secondary-foreground tabular-nums">
              <span className="sr-only">{text.columns.token} </span>
              {formatToken(patient.token)}
            </span>
            <div className="min-w-0 flex-1">
              <PatientLink patient={patient} text={text} />
              <p className="type-caption text-muted-foreground">
                {getDetail(patient, text, language)}
              </p>
            </div>
          </div>
          {/* The line above already says "Not arrived". */}
          {patient.status !== "NOT_ARRIVED" && (
            <div className="flex flex-wrap gap-2">
              <QueueStatusChip patient={patient} text={text} />
              <FeeDueChip patient={patient} text={text} />
            </div>
          )}
          <QueueActions patient={patient} {...actionProps} />
        </li>
      ))}
    </ul>
  )
}

/** "Age 9, walk-in, about 7:25" or "Not arrived, about 7:20" */
function getDetail(
  { status, age, isWalkIn, estimatedAt }: QueuePatient,
  text: TodayQueueText,
  language: Language
) {
  const hasTurn = status === "NOT_ARRIVED" || status === "CHECKED_IN"
  return [
    status === "NOT_ARRIVED" && text.notArrived,
    status !== "NOT_ARRIVED" && age !== null && text.age(age),
    isWalkIn && text.walkIn,
    hasTurn && text.aboutTime(formatShortClock(estimatedAt, language)),
  ]
    .filter(Boolean)
    .join(", ")
}
