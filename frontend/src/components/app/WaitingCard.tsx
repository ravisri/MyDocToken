import type { ReactNode } from "react"
import type { DoctorQueuePatient } from "@shared/doctor-queue"
import { cn } from "cn"

import { CallChip } from "@/components/app/QueueChips"
import { formatProblems } from "@/lib/format-problems"
import { formatToken } from "@/lib/format-token"
import { getQueueName, isUnknownEmergency } from "@/lib/get-queue-name"
import type { DoctorQueueText } from "@/pages/doctor-queue-text"
import { useLanguageStore } from "@/stores/language-store"

type PatientsProps = { patients: DoctorQueuePatient[]; text: DoctorQueueText }

/** Who is called next, in this order. */
export function WaitingCard({ patients, text }: PatientsProps) {
  const language = useLanguageStore((state) => state.language)

  function getDetail(patient: DoctorQueuePatient) {
    if (isUnknownEmergency(patient)) return text.detailsLater
    const { age, problems } = patient
    const names = formatProblems(problems, language)
    return [
      age !== null && text.age(age),
      // In the middle of a line: "Age 5, fever".
      age === null ? names : names.toLowerCase(),
    ]
      .filter(Boolean)
      .join(", ")
  }

  return (
    <QueueCard title={text.waiting} count={patients.length}>
      {patients.length > 0 ? (
        <ul>
          {patients.map((patient, index) => (
            <PatientRow
              key={patient.bookingId}
              patient={patient}
              detail={getDetail(patient)}
              text={text}
            >
              {index === 0 && <CallChip look="next">{text.next}</CallChip>}
            </PatientRow>
          ))}
        </ul>
      ) : (
        <p className="type-body text-muted-foreground">{text.noOneWaiting}</p>
      )}
    </QueueCard>
  )
}

/** Who was not there when the doctor called. Only the reception brings them back. */
export function SkippedCard({ patients, text }: PatientsProps) {
  if (patients.length === 0) return null
  return (
    <QueueCard title={text.skipped}>
      <ul>
        {patients.map((patient) => (
          <PatientRow
            key={patient.bookingId}
            patient={patient}
            detail={text.notBack}
            isQuiet
            text={text}
          >
            <CallChip look="skipped">{text.skipped}</CallChip>
          </PatientRow>
        ))}
      </ul>
      <p className="type-caption text-muted-foreground">{text.skippedDetail}</p>
    </QueueCard>
  )
}

type NotArrivedCardProps = { tokens: number[]; text: DoctorQueueText }

export function NotArrivedCard({ tokens, text }: NotArrivedCardProps) {
  const language = useLanguageStore((state) => state.language)
  if (tokens.length === 0) return null

  const list = new Intl.ListFormat(`${language}-IN`).format(
    tokens.map(formatToken)
  )
  return (
    <QueueCard title={text.notArrived} count={tokens.length}>
      <p className="type-body">{text.notArrivedDetail(list, tokens.length)}</p>
    </QueueCard>
  )
}

type QueueCardProps = { title: string; count?: number; children: ReactNode }

function QueueCard({ title, count, children }: QueueCardProps) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground lg:p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="type-heading">{title}</h2>
        {count !== undefined && (
          <p className="type-label tabular-nums">{count}</p>
        )}
      </div>
      {children}
    </section>
  )
}

type PatientRowProps = {
  patient: DoctorQueuePatient
  detail: string
  isQuiet?: boolean
  text: DoctorQueueText
  /** A chip on the right. */
  children: ReactNode
}

function PatientRow({
  patient,
  detail,
  isQuiet = false,
  text,
  children,
}: PatientRowProps) {
  return (
    <li className="flex items-center gap-3 border-t py-3 first:border-t-0 first:pt-0 last:pb-0">
      <span
        className={cn(
          "flex size-12 shrink-0 items-center justify-center rounded-full type-heading tabular-nums",
          isQuiet
            ? "bg-muted text-foreground"
            : "bg-secondary text-secondary-foreground"
        )}
      >
        {formatToken(patient.token)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="type-label wrap-break-word">
          {getQueueName(patient, text)}
        </p>
        <p className="type-caption text-muted-foreground">{detail}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </li>
  )
}
