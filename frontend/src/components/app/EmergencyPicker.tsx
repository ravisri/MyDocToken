import { useEffect, useRef, type ReactNode } from "react"
import type { DoctorQueuePatient } from "@shared/doctor-queue"
import { ChevronRight, UserPlus } from "lucide-react"

import { AppButton } from "@/components/app/AppButton"
import { formatToken } from "@/lib/format-token"
import { getQueueName } from "@/lib/get-queue-name"
import type { DoctorQueueText } from "@/pages/doctor-queue-text"

type EmergencyPickerProps = {
  current: DoctorQueuePatient | null
  waiting: DoctorQueuePatient[]
  isLocked: boolean
  text: DoctorQueueText
  /** null is a new patient without a token. */
  onPick: (bookingId: string | null) => void
  onClose: () => void
}

/** Who goes in before everyone else. */
export function EmergencyPicker({
  current,
  waiting,
  isLocked,
  text,
  onPick,
  onClose,
}: EmergencyPickerProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  // The pressed button is gone. The hidden copy of this list cannot take the focus.
  useEffect(() => headingRef.current?.focus(), [])

  return (
    <div className="flex flex-col gap-2">
      <div>
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="type-heading outline-none"
        >
          {text.whoIsEmergency}
        </h2>
        <p className="type-caption text-muted-foreground">
          {current
            ? text.currentWaits(formatToken(current.token))
            : text.calledNow}
        </p>
      </div>
      {/* Many people can wait, and the bar on phones must not cover the whole page. The space
          around the list keeps the focus ring visible. */}
      <ul className="-m-1.5 flex max-h-[45svh] flex-col gap-2 overflow-y-auto p-1.5">
        {waiting.map((patient) => (
          <li key={patient.bookingId}>
            <PickButton
              isLocked={isLocked}
              onClick={() => onPick(patient.bookingId)}
            >
              <span className={discClass}>{formatToken(patient.token)}</span>
              <span className="min-w-0 flex-1 type-label wrap-break-word">
                {getQueueName(patient, text)}
              </span>
            </PickButton>
          </li>
        ))}
        <li>
          <PickButton isLocked={isLocked} onClick={() => onPick(null)}>
            <span className={discClass}>
              <UserPlus className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1 type-label">
              {text.newWithoutToken}
            </span>
          </PickButton>
        </li>
      </ul>
      <AppButton
        variant="ghost"
        onClick={onClose}
        className="w-full text-primary hover:text-primary"
      >
        {text.goBack}
      </AppButton>
    </div>
  )
}

const discClass =
  "flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary type-heading text-secondary-foreground tabular-nums"

type PickButtonProps = {
  isLocked: boolean
  onClick: () => void
  children: ReactNode
}

function PickButton({ isLocked, onClick, children }: PickButtonProps) {
  return (
    <button
      type="button"
      disabled={isLocked}
      onClick={onClick}
      className="flex min-h-(--control-lg) w-full items-center gap-3 rounded-lg border bg-card px-4 py-3.5 text-left text-card-foreground hover:bg-accent disabled:text-muted-foreground"
    >
      {children}
      <ChevronRight className="size-5 shrink-0" aria-hidden />
    </button>
  )
}
