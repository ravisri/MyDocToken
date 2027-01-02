import { useRef } from "react"
import type { LiveQueue } from "@shared/live-queue"
import {
  Armchair,
  Bell,
  Check,
  DoorOpen,
  House,
  Navigation,
  type LucideIcon,
} from "lucide-react"

import { AppButton } from "@/components/app/AppButton"
import { ProfileCard } from "@/components/app/ProfileCard"
import {
  getQueueStage,
  hasArrived,
  LEAVE_AT,
  type QueueStage,
} from "@/lib/queue-stage"
import { liveQueueText } from "@/pages/live-queue-text"
import { useLanguageStore } from "@/stores/language-store"

const icons: Record<QueueStage, LucideIcon> = {
  STAY: House,
  LEAVE: Navigation,
  COME: Armchair,
  NEXT: Armchair,
  INSIDE: DoorOpen,
  MISSED: Armchair,
}

type QueueAdviceProps = {
  queue: LiveQueue
  title: string
  detail: string
  isAlertOn: boolean
  onTurnOn: () => void
}

/** What to do now. While there is time, also the button for the alert. */
export function QueueAdvice({
  queue,
  title,
  detail,
  isAlertOn,
  onTurnOn,
}: QueueAdviceProps) {
  const text = liveQueueText[useLanguageStore((state) => state.language)]
  const alertRef = useRef<HTMLDivElement>(null)
  const stage = getQueueStage(queue)
  const isStaying = stage === "STAY"
  const Icon = isStaying && hasArrived(queue) ? Armchair : icons[stage]

  return (
    <ProfileCard>
      <div className="flex items-center gap-3">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-dusk text-dusk-foreground">
          <Icon className="size-6" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 className="type-heading">{title}</h2>
          <p className="type-body wrap-break-word">{detail}</p>
        </div>
      </div>
      {isStaying && (
        <div
          ref={alertRef}
          role="status"
          tabIndex={-1}
          className="rounded-lg outline-none"
        >
          {isAlertOn ? (
            <>
              <p className="flex min-h-(--control) items-center justify-center gap-2 rounded-lg bg-success-soft type-label text-success-soft-foreground">
                <Check className="size-5 shrink-0" aria-hidden />
                {text.alertOn}
              </p>
              <p className="mt-2 type-caption text-muted-foreground">
                {text.keepOpen}
              </p>
            </>
          ) : (
            <AppButton
              variant="outline"
              className="h-auto min-h-(--control) w-full border-input bg-card py-2 whitespace-normal text-foreground hover:bg-accent dark:bg-card dark:hover:bg-accent"
              onClick={() => {
                onTurnOn()
                // This button is about to disappear, so keep the focus here.
                alertRef.current?.focus()
              }}
            >
              <Bell className="size-5" aria-hidden />
              {(queue.ahead ?? 0) > LEAVE_AT
                ? text.alertMe(LEAVE_AT)
                : text.alertMeToLeave}
            </AppButton>
          )}
        </div>
      )}
    </ProfileCard>
  )
}
