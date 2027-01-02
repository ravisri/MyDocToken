import { useEffect, useRef, type ReactNode, type Ref } from "react"
import type {
  CallAction,
  CallRequest,
  DoctorQueueResponse,
} from "@shared/doctor-queue"
import { cn } from "cn"
import {
  ArrowRight,
  Check,
  Siren,
  SkipForward,
  type LucideIcon,
} from "lucide-react"

import { AppButton } from "@/components/app/AppButton"
import { EmergencyPicker } from "@/components/app/EmergencyPicker"
import { formatToken } from "@/lib/format-token"
import { getQueueName } from "@/lib/get-queue-name"
import type { DoctorQueueText } from "@/pages/doctor-queue-text"

type CallActionsProps = {
  queue: Pick<DoctorQueueResponse, "current" | "waiting">
  /** The doctor is choosing who the emergency is. */
  isAsking: boolean
  isLocked: boolean
  text: DoctorQueueText
  onAskingChange: (isAsking: boolean) => void
  onCall: (action: CallAction, request: CallRequest) => void
}

/** What the doctor can do next. On the page twice: in the bar on phones, and on desktop. */
export function CallActions({
  queue: { current, waiting },
  isAsking,
  isLocked,
  text,
  onAskingChange,
  onCall,
}: CallActionsProps) {
  const emergencyRef = useRef<HTMLButtonElement>(null)
  const wentBack = useRef(false)

  // "Go back" is gone, so the focus returns to the button that opened the list.
  useEffect(() => {
    if (isAsking || !wentBack.current) return
    wentBack.current = false
    emergencyRef.current?.focus()
  }, [isAsking])

  const currentId = current?.bookingId ?? null
  const [next] = waiting

  if (isAsking) {
    return (
      <EmergencyPicker
        current={current}
        waiting={waiting}
        isLocked={isLocked}
        text={text}
        onPick={(callId) => onCall("emergency", { currentId, callId })}
        onClose={() => {
          wentBack.current = true
          onAskingChange(false)
        }}
      />
    )
  }

  const complete = () => onCall("complete", { currentId, callId: null })

  return (
    <div className="flex flex-col gap-2">
      {next ? (
        <AppButton
          size="large"
          disabled={isLocked}
          onClick={() => onCall("next", { currentId, callId: next.bookingId })}
          className={mainClass}
        >
          <ArrowRight className="size-6" aria-hidden />
          <span className="flex min-w-0 flex-col items-center leading-tight">
            <span className="text-xl/[1.3]">{text.nextPatient}</span>
            <span className="type-caption wrap-anywhere">
              {current
                ? text.finishAndCall(
                    formatToken(current.token),
                    formatToken(next.token)
                  )
                : text.call(formatToken(next.token), getQueueName(next, text))}
            </span>
          </span>
        </AppButton>
      ) : (
        current && (
          <AppButton
            size="large"
            disabled={isLocked}
            onClick={complete}
            className={cn(mainClass, "text-xl")}
          >
            <Check className="size-6" aria-hidden />
            {text.completeVisit}
          </AppButton>
        )
      )}
      <div className="flex gap-2">
        {current && next && (
          <SmallAction icon={Check} isLocked={isLocked} onClick={complete}>
            {text.complete}
          </SmallAction>
        )}
        {current && (
          <SmallAction
            icon={SkipForward}
            isLocked={isLocked}
            onClick={() =>
              onCall("skip", { currentId, callId: next?.bookingId ?? null })
            }
          >
            {text.skip}
          </SmallAction>
        )}
        <SmallAction
          ref={emergencyRef}
          icon={Siren}
          isLocked={isLocked}
          onClick={() => onAskingChange(true)}
          className="border-destructive text-destructive hover:text-destructive"
        >
          {text.emergency}
        </SmallAction>
      </div>
    </div>
  )
}

const mainClass =
  "h-auto min-h-(--control-lg) w-full border-0 py-2 whitespace-normal"

type SmallActionProps = {
  ref?: Ref<HTMLButtonElement>
  icon: LucideIcon
  isLocked: boolean
  onClick: () => void
  className?: string
  children: ReactNode
}

/** An icon above its word, so that three fit beside each other on a small phone. */
function SmallAction({
  ref,
  icon: Icon,
  isLocked,
  onClick,
  className,
  children,
}: SmallActionProps) {
  return (
    <AppButton
      ref={ref}
      variant="outline"
      size="large"
      disabled={isLocked}
      onClick={onClick}
      className={cn(
        "h-auto min-h-(--control-lg) min-w-0 flex-1 flex-col gap-0.5 border-input bg-card px-1 py-2 whitespace-normal hover:bg-accent dark:bg-card dark:hover:bg-accent",
        className
      )}
    >
      <Icon className="size-5" aria-hidden />
      {children}
    </AppButton>
  )
}
