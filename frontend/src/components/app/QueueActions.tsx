import type { QueueAction, QueuePatient } from "@shared/queue"
import { cn } from "cn"
import { Check, Undo2, type LucideIcon } from "lucide-react"

import { AppButton } from "@/components/app/AppButton"
import { formatToken } from "@/lib/format-token"
import type { TodayQueueText } from "@/pages/today-queue-text"

/** What the reception can do next. Someone marked as a no-show can still arrive late. */
const actionsFor: Partial<Record<QueuePatient["status"], QueueAction[]>> = {
  NOT_ARRIVED: ["check-in", "no-show"],
  NO_SHOW: ["check-in"],
  SKIPPED: ["return"],
}

const icons: Partial<Record<QueueAction, LucideIcon>> = {
  "check-in": Check,
  return: Undo2,
}

export type QueueActionsProps = {
  patient: QueuePatient
  /** A change is being saved. */
  isLocked: boolean
  text: TodayQueueText
  onAction: (patient: QueuePatient, action: QueueAction) => void
  /** Buttons for the table: lower, and as wide as their words. */
  isCompact?: boolean
}

export function QueueActions({
  patient,
  isLocked,
  text,
  onAction,
  isCompact = false,
}: QueueActionsProps) {
  const actions = actionsFor[patient.status]
  if (!actions) return null

  return (
    <div className={cn("flex", isCompact ? "gap-1" : "gap-2")}>
      {actions.map((action) => {
        const Icon = icons[action]
        return (
          <AppButton
            key={action}
            variant={action === "no-show" ? "ghost" : "secondary"}
            aria-label={`${text.actions[action]}: ${formatToken(patient.token)}, ${patient.name ?? text.noName}`}
            // Not "disabled": that would take the focus away for a moment.
            aria-disabled={isLocked}
            onClick={() => {
              if (!isLocked) onAction(patient, action)
            }}
            className={cn(
              "aria-disabled:cursor-wait",
              action === "no-show" && "text-primary hover:text-primary",
              isCompact
                ? "h-(--control-desk) px-3.5"
                : "h-auto min-h-(--control) flex-1 px-3 whitespace-normal"
            )}
          >
            {Icon && <Icon className="size-5" aria-hidden />}
            {text.actions[action]}
          </AppButton>
        )
      })}
    </div>
  )
}
