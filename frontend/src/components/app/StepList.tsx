import { cn } from "cn"
import type { LucideIcon } from "lucide-react"

type Tone = "now" | "next" | "done"

type StepListProps = {
  steps: {
    icon: LucideIcon
    title: string
    detail?: string
    /** Longer text below, in normal size. Keeps its line breaks. */
    body?: string
    /**
     * Only for steps that happen by themselves: "now" is running, "next" has not started.
     * "done" is green, for money that arrived.
     */
    tone?: Tone
  }[]
}

const toneClass: Record<Tone, string> = {
  now: "bg-warning-soft text-warning-soft-foreground",
  next: "bg-muted text-foreground",
  done: "bg-success-soft text-success-soft-foreground",
}

/** Numbered by order: each circle is joined to the next one by a line. */
export function StepList({ steps }: StepListProps) {
  return (
    <ol>
      {steps.map(({ icon: Icon, title, detail, body, tone }, index) => (
        <li
          // The same thing can happen twice, so the title alone is not enough.
          key={`${index} ${title}`}
          aria-current={tone === "now" ? "step" : undefined}
          className="relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 pb-5 not-last:before:absolute not-last:before:top-10 not-last:before:bottom-0 not-last:before:left-[19px] not-last:before:w-0.5 not-last:before:bg-border last:pb-0"
        >
          <span
            className={cn(
              "flex size-10 items-center justify-center rounded-full",
              tone ? toneClass[tone] : "bg-secondary text-secondary-foreground"
            )}
          >
            <Icon className="size-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="type-label">{title}</p>
            {detail !== undefined && (
              <p className="type-caption text-muted-foreground">{detail}</p>
            )}
            {body !== undefined && (
              <p className="mt-1 type-body wrap-anywhere whitespace-pre-line">
                {body}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}
