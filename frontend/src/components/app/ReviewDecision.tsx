import { BadgeCheck, Ban, Undo2 } from "lucide-react"

import { AppButton } from "@/components/app/AppButton"
import { FieldErrorText } from "@/components/app/FieldErrorText"
import type { ClinicReviewText } from "@/pages/clinic-review-text"

type ReviewDecisionProps = {
  checksDone: number
  checkCount: number
  /** What went wrong, or what is still to do. */
  error?: string
  isSaving: boolean
  text: ClinicReviewText
  onVerify: () => void
  onSendBack: () => void
  onBlock: () => void
}

/** The progress of the checks, and the three answers of A3. */
export function ReviewDecision({
  checksDone,
  checkCount,
  error,
  isSaving,
  text,
  onVerify,
  onSendBack,
  onBlock,
}: ReviewDecisionProps) {
  return (
    <div className="flex flex-col gap-2 lg:gap-3">
      <div>
        <div className="flex justify-between gap-2 type-label">
          <p>{text.checksDone}</p>
          <p role="status">{text.doneOf(checksDone, checkCount)}</p>
        </div>
        <div
          aria-hidden
          className="mt-1 h-2 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full bg-success-soft-foreground"
            style={{ width: `${(checksDone / checkCount) * 100}%` }}
          />
        </div>
      </div>
      <div role="alert" className="empty:hidden">
        {error && <FieldErrorText className="mt-0">{error}</FieldErrorText>}
      </div>
      <AppButton
        // Not "disabled" while waiting: that would take the keyboard focus away.
        aria-disabled={isSaving}
        onClick={onVerify}
        className="h-auto min-h-(--control) w-full bg-success py-2 whitespace-normal text-success-foreground hover:bg-success/90 aria-disabled:cursor-wait aria-disabled:opacity-70"
      >
        <BadgeCheck className="size-5" aria-hidden />
        {isSaving ? text.saving : text.verify}
      </AppButton>
      <div className="flex gap-2">
        <AppButton
          variant="outline"
          aria-disabled={isSaving}
          onClick={onSendBack}
          className="h-auto min-h-(--control) flex-1 border-input bg-card px-2 py-1 whitespace-normal"
        >
          <Undo2 className="size-5" aria-hidden />
          {text.sendBack}
        </AppButton>
        <AppButton
          variant="outline"
          aria-disabled={isSaving}
          onClick={onBlock}
          className="h-auto min-h-(--control) flex-1 border-destructive bg-card px-2 py-1 whitespace-normal text-destructive hover:bg-destructive-soft hover:text-destructive-soft-foreground dark:border-destructive dark:bg-card dark:hover:bg-destructive-soft"
        >
          <Ban className="size-5" aria-hidden />
          {text.block}
        </AppButton>
      </div>
    </div>
  )
}
