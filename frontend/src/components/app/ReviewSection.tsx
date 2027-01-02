import type { ReactNode } from "react"
import { Check } from "lucide-react"

type ReviewSectionProps = {
  step: number
  title: string
  /** What our admin confirms. Left out once the decision is made. */
  check?: {
    label: string
    isDone: boolean
    onDoneChange: (isDone: boolean) => void
  }
  children: ReactNode
}

/** One numbered part of A3, with its check at the end. */
export function ReviewSection({
  step,
  title,
  check,
  children,
}: ReviewSectionProps) {
  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground lg:p-6">
      <h2 className="flex items-center gap-3 type-heading">
        <span
          aria-hidden
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary type-label text-primary-foreground"
        >
          {step}
        </span>
        {title}
      </h2>
      {children}
      {check && (
        <label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border border-input bg-card px-4 py-3 type-label has-checked:border-success-soft-foreground has-checked:bg-success-soft has-checked:text-success-soft-foreground has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring">
          <span className="relative flex size-6 shrink-0">
            <input
              type="checkbox"
              checked={check.isDone}
              onChange={(event) => check.onDoneChange(event.target.checked)}
              className="peer size-6 cursor-pointer appearance-none rounded-[6px] border-2 border-input bg-card outline-none checked:border-success-soft-foreground checked:bg-success-soft-foreground"
            />
            <Check
              aria-hidden
              strokeWidth={3.5}
              className="pointer-events-none absolute inset-1 size-4 text-success-soft opacity-0 peer-checked:opacity-100"
            />
          </span>
          <span className="min-w-0 wrap-break-word">{check.label}</span>
        </label>
      )}
    </section>
  )
}
