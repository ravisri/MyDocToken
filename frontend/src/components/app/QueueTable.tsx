import type { QueuePatient } from "@shared/queue"
import { cn } from "cn"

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

/** The widths come from the design. Below 1400px, "Back, after 2 more" needs a little extra. */
const columns = [
  { name: "token", width: "w-[8%]" },
  { name: "patient", width: "w-[17%] min-[1400px]:w-[19%]" },
  { name: "status", width: "w-[20%] min-[1400px]:w-[18%]" },
  { name: "payment", width: "w-[14%]" },
  { name: "turn", width: "w-[13%]" },
  { name: "action", width: "w-[28%]" },
] as const

const cellClass = "border-t px-3 py-2.5 first:pl-5 last:pr-5"

type QueueTableProps = Omit<QueueActionsProps, "patient" | "isCompact"> & {
  patients: QueuePatient[]
}

/** The queue as a table, for wide screens. */
export function QueueTable({ patients, ...actionProps }: QueueTableProps) {
  const language = useLanguageStore((state) => state.language)
  const { text } = actionProps

  return (
    <div className="overflow-clip rounded-xl border bg-card text-card-foreground">
      <table className="w-full table-fixed border-separate border-spacing-0 text-left">
        <thead>
          <tr>
            {columns.map(({ name, width }) => (
              <th
                key={name}
                scope="col"
                className={cn(
                  "p-3 type-caption text-muted-foreground first:pl-5 last:pr-5",
                  width
                )}
              >
                {text.columns[name]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {patients.map((patient) => {
            const isCurrent = patient.status === "WITH_DOCTOR"
            return (
              <tr
                key={patient.bookingId}
                data-booking={patient.bookingId}
                tabIndex={-1}
                // Inside the row, because the table cuts off what is outside.
                className={cn(
                  "-outline-offset-3",
                  isCurrent && "bg-turn-soft text-turn-soft-foreground"
                )}
              >
                <td className={cn(cellClass, "type-heading tabular-nums")}>
                  {formatToken(patient.token)}
                </td>
                <th scope="row" className={cellClass}>
                  <PatientLink patient={patient} text={text} />
                  <span
                    className={cn(
                      "block type-caption",
                      !isCurrent && "text-muted-foreground"
                    )}
                  >
                    {getAge(patient, text)}
                  </span>
                </th>
                <td className={cellClass}>
                  <QueueStatusChip patient={patient} text={text} />
                </td>
                <td className={cellClass}>
                  {patient.feeDue === null ? (
                    text.paid
                  ) : (
                    <FeeDueChip patient={patient} text={text} />
                  )}
                </td>
                <td className={cellClass}>
                  {getTurn(patient, text, language)}
                </td>
                <td className={cellClass}>
                  <QueueActions patient={patient} {...actionProps} isCompact />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/** "Age 9, walk-in" */
function getAge({ age, isWalkIn }: QueuePatient, text: TodayQueueText) {
  return [age !== null && text.age(age), isWalkIn && text.walkIn]
    .filter(Boolean)
    .join(", ")
}

function getTurn(
  { status, estimatedAt }: QueuePatient,
  text: TodayQueueText,
  language: Language
) {
  switch (status) {
    case "WITH_DOCTOR":
      return text.turnNow
    case "CHECKED_IN":
    case "NOT_ARRIVED":
      return text.turnAbout(formatShortClock(estimatedAt, language))
    case "SKIPPED":
    case "RETURNED":
      return text.turnLater
    case "NO_SHOW":
      return null
  }
}
