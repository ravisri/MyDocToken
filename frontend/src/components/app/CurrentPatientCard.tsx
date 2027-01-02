import type { CurrentPatient } from "@shared/doctor-queue"
import { cn } from "cn"
import { ClipboardPenLine } from "lucide-react"
import { Link } from "react-router-dom"

import { appButtonSizes } from "@/components/app/AppButton"
import { DetailRows } from "@/components/app/DetailRows"
import { CallChip } from "@/components/app/QueueChips"
import { buttonVariants } from "@/components/ui/button"
import { formatProblems } from "@/lib/format-problems"
import { getDateParts } from "@/lib/format-session"
import { formatToken } from "@/lib/format-token"
import { getQueueName, isUnknownEmergency } from "@/lib/get-queue-name"
import { toVisitPage } from "@/lib/staff-clinic"
import type { DoctorQueueText } from "@/pages/doctor-queue-text"
import { useLanguageStore, type Language } from "@/stores/language-store"

type CurrentPatientCardProps = {
  patient: CurrentPatient
  /** Time of the server, to leave out the year of a visit this year. */
  serverNow: string
  text: DoctorQueueText
}

/** The patient with the doctor: a large token, who they are and why they came. */
export function CurrentPatientCard({
  patient,
  serverNow,
  text,
}: CurrentPatientCardProps) {
  const language = useLanguageStore((state) => state.language)
  const { token, age, problems, isEmergency, lastVisit } = patient
  const isUnknown = isUnknownEmergency(patient)

  const rows = [
    {
      label: text.problem,
      value:
        formatProblems(problems, language) ||
        (isUnknown ? text.problemLater : text.noProblem),
    },
    {
      label: text.lastVisit,
      value: isUnknown
        ? text.notKnown
        : lastVisit
          ? formatVisitDate(lastVisit, serverNow, language)
          : text.firstVisit,
    },
  ]

  return (
    <div className="overflow-hidden rounded-xl border bg-card text-card-foreground lg:flex">
      <div className="flex flex-col justify-center bg-turn px-4 pt-3 pb-4 text-center text-turn-foreground lg:flex-[1_1_182px] lg:py-6">
        <p className="type-label">{text.withYou}</p>
        <p className="type-token tabular-nums">{formatToken(token)}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-3 p-4 lg:flex-[2_1_260px] lg:p-6">
        <div>
          <h2 className="type-heading wrap-break-word lg:type-title">
            {getQueueName(patient, text)}
          </h2>
          {(isUnknown || age !== null) && (
            <p className="type-body text-muted-foreground">
              {age === null ? text.detailsLater : text.age(age)}
            </p>
          )}
        </div>
        {isEmergency && (
          <p className="flex">
            <CallChip look="emergency">{text.emergency}</CallChip>
          </p>
        )}
        <div className="border-t pt-1.5">
          <DetailRows rows={rows} />
        </div>
        <Link
          to={toVisitPage(patient.bookingId)}
          className={cn(
            buttonVariants({ variant: "secondary" }),
            appButtonSizes.default,
            "h-auto min-h-(--control) w-full py-2 whitespace-normal"
          )}
        >
          <ClipboardPenLine className="size-5 shrink-0" aria-hidden />
          {text.openVisit}
        </Link>
      </div>
    </div>
  )
}

/** "14 Nov", or "14 Nov 2025" for an earlier year. */
function formatVisitDate(date: string, serverNow: string, language: Language) {
  const { day, month } = getDateParts(date, language)
  const year = date.slice(0, 4)
  return year === serverNow.slice(0, 4)
    ? `${day} ${month}`
    : `${day} ${month} ${year}`
}
