import type { QueuePoint } from "@shared/live-queue"
import { cn } from "cn"

import { formatToken } from "@/lib/format-token"
import type { LiveQueueText } from "@/pages/live-queue-text"

const circleClass: Record<QueuePoint["state"], string> = {
  DONE: "border-border bg-muted text-muted-foreground",
  NOW: "border-primary bg-primary text-primary-foreground",
  WAITING: "border-border bg-card text-card-foreground",
  MORE: "border-dashed border-border bg-card text-muted-foreground",
  YOU: "border-turn-foreground bg-turn text-turn-foreground",
}

type QueueLineProps = { line: QueuePoint[]; text: LiveQueueText }

/** "The queue now": circles joined by a line, from who was seen last to this patient. */
export function QueueLine({ line, text }: QueueLineProps) {
  const labels: Record<QueuePoint["state"], string> = {
    DONE: text.done,
    NOW: text.now,
    WAITING: "",
    MORE: "",
    YOU: text.you,
  }

  return (
    <ol className="flex">
      {line.map((point, index) => (
        <li
          key={point.state === "MORE" ? "more" : point.token}
          className={cn(
            "relative flex min-w-0 flex-1 flex-col items-center gap-1 text-center",
            // To the middle of the next circle, which covers the end.
            index < line.length - 1 &&
              "before:absolute before:top-[19px] before:left-1/2 before:h-0.5 before:w-full before:bg-border"
          )}
        >
          <span
            className={cn(
              "relative flex size-10 items-center justify-center rounded-full border-2 text-base font-bold tabular-nums",
              circleClass[point.state]
            )}
          >
            {point.state === "MORE" ? (
              <>
                <span aria-hidden>+{point.count}</span>
                <span className="sr-only">{text.more(point.count)}</span>
              </>
            ) : (
              formatToken(point.token)
            )}
          </span>
          <span className="min-h-[22px] type-caption">
            {labels[point.state]}
            {point.state === "WAITING" && (
              <span className="sr-only">{text.waiting}</span>
            )}
          </span>
        </li>
      ))}
    </ol>
  )
}
