import { useEffect, useEffectEvent, type ReactNode } from "react"
import { UNDO_SECONDS } from "@shared/undo"
import { cn } from "cn"
import {
  ArrowRight,
  BadgeCheck,
  Ban,
  Undo2,
  type LucideIcon,
} from "lucide-react"
import { Link } from "react-router-dom"

import { AppButton, appButtonSizes } from "@/components/app/AppButton"
import { FieldErrorText } from "@/components/app/FieldErrorText"
import { buttonVariants } from "@/components/ui/button"
import { ADMIN_CLINICS_PATH } from "@/lib/admin"
import type { ClinicReviewText } from "@/pages/clinic-review-text"

export type ReviewResultKind = "verify" | "sendBack" | "block"

const looks: Record<ReviewResultKind, { icon: LucideIcon; color: string }> = {
  verify: {
    icon: BadgeCheck,
    color: "bg-success-soft text-success-soft-foreground",
  },
  sendBack: {
    icon: Undo2,
    color: "bg-warning-soft text-warning-soft-foreground",
  },
  block: {
    icon: Ban,
    color: "bg-destructive-soft text-destructive-soft-foreground",
  },
}

type ReviewResultProps = {
  kind: ReviewResultKind
  title: string
  detail: string
  error?: string
  text: ClinicReviewText
  /** What can still be done about it. */
  children?: ReactNode
}

/** What was decided about a clinic, now or earlier. */
export function ReviewResult({
  kind,
  title,
  detail,
  error,
  text,
  children,
}: ReviewResultProps) {
  const { icon: Icon, color } = looks[kind]

  return (
    <div className="flex flex-col gap-4">
      <span
        className={cn(
          "flex size-14 items-center justify-center rounded-full",
          color
        )}
      >
        <Icon className="size-6" aria-hidden />
      </span>
      <div role="status" className="wrap-anywhere">
        <h2 className="type-heading">{title}</h2>
        <p className="type-body">{detail}</p>
      </div>
      <div role="alert" className="empty:hidden">
        {error && <FieldErrorText className="mt-0">{error}</FieldErrorText>}
      </div>
      <Link
        to={ADMIN_CLINICS_PATH}
        className={cn(buttonVariants(), appButtonSizes.default)}
      >
        {text.goToClinics}
        <ArrowRight className="size-5" aria-hidden />
      </Link>
      {children}
    </div>
  )
}

type UndoDecisionProps = {
  isUndoing: boolean
  text: ClinicReviewText
  onUndo: () => void
  /** The time to undo is over. */
  onEnd: () => void
}

/** Takes the decision back. Shown for a few seconds only. */
export function UndoDecision({
  isUndoing,
  text,
  onUndo,
  onEnd,
}: UndoDecisionProps) {
  const handleEnd = useEffectEvent(onEnd)

  useEffect(() => {
    // Wait for the answer first.
    if (isUndoing) return
    const timeout = setTimeout(() => handleEnd(), UNDO_SECONDS * 1000)
    return () => clearTimeout(timeout)
  }, [isUndoing])

  return (
    <AppButton
      variant="ghost"
      aria-disabled={isUndoing}
      onClick={() => {
        if (!isUndoing) onUndo()
      }}
      className="text-primary"
    >
      <Undo2 className="size-5" aria-hidden />
      {text.undo}
    </AppButton>
  )
}
