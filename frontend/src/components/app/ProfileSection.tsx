import type { ReactNode } from "react"
import { cn } from "cn"
import { Check, Pencil } from "lucide-react"

import type { CompleteProfileText } from "@/pages/complete-profile-text"

type ProfileSectionProps = {
  step: number
  title: string
  isReady: boolean
  text: CompleteProfileText
  children: ReactNode
}

/** One numbered part of O2. */
export function ProfileSection({
  step,
  title,
  isReady,
  text,
  children,
}: ProfileSectionProps) {
  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground md:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex min-w-0 items-center gap-3 type-heading">
          <span
            aria-hidden
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary type-label text-primary-foreground"
          >
            {step}
          </span>
          {title}
        </h2>
        <ReadyChip isReady={isReady} text={text} />
      </div>
      {children}
    </section>
  )
}

type ReadyChipProps = { isReady: boolean; text: CompleteProfileText }

/** "Ready" or "To do" */
export function ReadyChip({ isReady, text }: ReadyChipProps) {
  const Icon = isReady ? Check : Pencil
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-0.75 type-caption whitespace-nowrap",
        isReady
          ? "bg-success-soft text-success-soft-foreground"
          : "bg-muted text-foreground"
      )}
    >
      <Icon className="size-4" aria-hidden />
      {isReady ? text.ready : text.toDo}
    </span>
  )
}
