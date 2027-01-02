import type { AdminClinicStatus } from "@shared/admin-clinics"
import { cn } from "cn"
import {
  BadgeCheck,
  Ban,
  Clock,
  PencilLine,
  type LucideIcon,
} from "lucide-react"

import { clinicStatusText } from "@/pages/clinic-status-text"
import { useLanguageStore } from "@/stores/language-store"

const looks: Record<AdminClinicStatus, { icon: LucideIcon; color: string }> = {
  TO_CHECK: {
    icon: Clock,
    color: "bg-warning-soft text-warning-soft-foreground",
  },
  VERIFIED: {
    icon: BadgeCheck,
    color: "bg-success-soft text-success-soft-foreground",
  },
  DRAFT: { icon: PencilLine, color: "bg-muted text-foreground" },
  BLOCKED: {
    icon: Ban,
    color: "bg-destructive-soft text-destructive-soft-foreground",
  },
}

type ClinicStatusChipProps = {
  status: AdminClinicStatus
  /** Other words for the same status. Our admin reads "To check", not "Under verification". */
  label?: string
}

/** Where a clinic stands, from O1 until our admin has verified it. */
export function ClinicStatusChip({ status, label }: ClinicStatusChipProps) {
  const text = clinicStatusText[useLanguageStore((state) => state.language)]
  const { icon: Icon, color } = looks[status]

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-0.75 type-caption whitespace-nowrap",
        color
      )}
    >
      <Icon className="size-4" aria-hidden />
      {label ?? text.statuses[status]}
    </span>
  )
}
