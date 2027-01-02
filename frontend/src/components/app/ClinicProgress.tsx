import type { ReactNode } from "react"
import type { ClinicDraft } from "@shared/clinic-draft"
import { cn } from "cn"
import { Check, Clock, EyeOff, Hospital, PencilLine } from "lucide-react"

import type { CompleteProfileText } from "@/pages/complete-profile-text"

type ClinicProgressProps = {
  draft: ClinicDraft
  /** Our admin is checking it. */
  isSent: boolean
  /** The numbered parts of the page, and if they are complete. */
  parts: { title: string; isReady: boolean }[]
  text: CompleteProfileText
  /** What is still missing from O1. */
  children?: ReactNode
}

/** The clinic from O1. On desktop also how far the profile is. */
export function ClinicProgress({
  draft,
  isSent,
  parts,
  text,
  children,
}: ClinicProgressProps) {
  const StatusIcon = isSent ? Clock : PencilLine

  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground md:p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="type-heading">{text.yourClinic}</h2>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-0.75 type-caption whitespace-nowrap",
            isSent
              ? "bg-warning-soft text-warning-soft-foreground"
              : "bg-muted text-foreground"
          )}
        >
          <StatusIcon className="size-4" aria-hidden />
          {isSent ? text.checking : text.draft}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
          <Hospital className="size-6" aria-hidden />
        </span>
        <div className="min-w-0 flex-1 wrap-anywhere">
          <p className="type-label">{draft.name}</p>
          <p className="type-caption text-muted-foreground">
            {draft.address}, {draft.area}
          </p>
        </div>
      </div>
      {children}
      <div className="hidden flex-col gap-4 lg:flex">
        <hr />
        <h2 className="type-heading">{text.progress}</h2>
        <ol className="flex flex-col gap-3">
          {parts.map(({ title, isReady }, index) => (
            <li key={title} className="flex items-center gap-3">
              <span
                aria-hidden
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full type-label",
                  isReady
                    ? "bg-success-soft text-success-soft-foreground"
                    : "bg-muted text-foreground"
                )}
              >
                {isReady ? <Check className="size-4.5" /> : index + 1}
              </span>
              <span className="grow type-label">{title}</span>
              <span className="type-caption text-muted-foreground">
                {isReady ? text.ready : text.toDo}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <p className="flex gap-2 type-caption">
        <EyeOff className="size-5 shrink-0 text-primary" aria-hidden />
        {text.hidden}
      </p>
    </section>
  )
}
