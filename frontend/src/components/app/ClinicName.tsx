import type { ClinicDraft } from "@shared/clinic-draft"
import { Hospital } from "lucide-react"

/** Name and place of the clinic from O1. */
export function ClinicName({ draft }: { draft: ClinicDraft }) {
  return (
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
  )
}
