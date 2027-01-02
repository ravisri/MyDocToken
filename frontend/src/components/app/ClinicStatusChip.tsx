import { cn } from "cn"
import { Clock, PencilLine } from "lucide-react"

import { clinicStatusText } from "@/pages/clinic-status-text"
import { useLanguageStore } from "@/stores/language-store"

/** "Under verification" or "Draft": where the clinic of O1 and O2 stands. */
export function ClinicStatusChip({ isSent }: { isSent: boolean }) {
  const text = clinicStatusText[useLanguageStore((state) => state.language)]
  const Icon = isSent ? Clock : PencilLine

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-0.75 type-caption whitespace-nowrap",
        isSent
          ? "bg-warning-soft text-warning-soft-foreground"
          : "bg-muted text-foreground"
      )}
    >
      <Icon className="size-4" aria-hidden />
      {isSent ? text.underVerification : text.draft}
    </span>
  )
}
