import type { QueuePatient } from "@shared/queue"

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
        {current && <p className="type-number tabular-nums">{current.token}</p>}
        <div className="min-w-0 flex-1">
          {current ? (
            <>
              <p className="type-caption">{text.withDoctorNow}</p>
              <p className="type-heading wrap-break-word">
                {current.name ?? text.noName}
              </p>
            </>
          ) : (
            <p className="type-heading">{text.nobodyWithDoctor}</p>
          )}
        </div>
        <div className="shrink-0 text-right">
          <p className="type-caption">{text.next}</p>
          <p className="type-heading tabular-nums">
            {nextToken ?? text.nobodyNext}
          </p>
        </div>
      </div>
    </section>
  )
}
