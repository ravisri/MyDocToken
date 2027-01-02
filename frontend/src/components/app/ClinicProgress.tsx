import type { ReactNode } from "react"
import type { ClinicDraft } from "@shared/clinic-draft"
import { cn } from "cn"
import { Check, EyeOff } from "lucide-react"

import { ClinicName } from "@/components/app/ClinicName"
import { ClinicStatusChip } from "@/components/app/ClinicStatusChip"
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
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground md:p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="type-heading">{text.yourClinic}</h2>
        <ClinicStatusChip status={isSent ? "TO_CHECK" : "DRAFT"} />
      </div>
      <ClinicName draft={draft} />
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
