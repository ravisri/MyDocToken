import type { QueuePatient } from "@shared/queue"

import { PatientLink } from "@/components/app/PatientLink"
import { formatToken } from "@/lib/format-token"
import type { TodayQueueText } from "@/pages/today-queue-text"

type CurrentTokenCardProps = {
  /** The patient with the doctor. */
  current: QueuePatient | undefined
  nextToken: number | null
  text: TodayQueueText
  className?: string
}

/** Who is with the doctor now, and who is called next. */
export function CurrentTokenCard({
  current,
  nextToken,
  text,
  className,
}: CurrentTokenCardProps) {
  return (
    <section aria-label={text.currentToken} className={className}>
      <div className="flex h-full items-center gap-4 rounded-xl bg-turn p-4 text-turn-foreground lg:px-6">
        {current && (
          <p className="type-number tabular-nums">
            {formatToken(current.token)}
          </p>
        )}
        <div className="min-w-0 flex-1">
          {current ? (
            <>
              <p className="type-caption">{text.withDoctorNow}</p>
              <PatientLink
                patient={current}
                text={text}
                className="type-heading decoration-turn-foreground/50 hover:text-inherit focus-visible:outline-turn-foreground"
              />
            </>
          ) : (
            <p className="type-heading">{text.nobodyWithDoctor}</p>
          )}
        </div>
        <div className="shrink-0 text-right">
          <p className="type-caption">{text.next}</p>
          <p className="type-heading tabular-nums">
            {nextToken === null ? text.nobodyNext : formatToken(nextToken)}
          </p>
        </div>
      </div>
    </section>
  )
}
