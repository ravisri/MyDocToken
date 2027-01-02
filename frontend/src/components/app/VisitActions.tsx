import { ArrowRight, Check } from "lucide-react"

import { AppButton } from "@/components/app/AppButton"
import { formatToken } from "@/lib/format-token"
import type { VisitRecordText } from "@/pages/visit-record-text"

type VisitActionsProps = {
  /**
   * What ends the visit: calling this token, or only completing it when nobody waits (null).
   * undefined when the visit is already complete.
   */
  nextToken: number | null | undefined
  /** false while the queue loads, or when it could not load: nobody can be called. */
  isQueueKnown: boolean
  isLocked: boolean
  text: VisitRecordText
  onSave: () => void
  onSaveAndFinish: () => void
}

/** Save, or save and finish. On the page twice: in the bar on phones, and on desktop. */
export function VisitActions({
  nextToken,
  isQueueKnown,
  isLocked,
  text,
  onSave,
  onSaveAndFinish,
}: VisitActionsProps) {
  const canFinish = nextToken !== undefined
  const isLast = isQueueKnown && nextToken === null
  const Icon = isLast ? Check : ArrowRight

  function getLabel() {
    if (isLast) return text.saveAndComplete
    return nextToken == null
      ? text.saveAndCallNext
      : text.saveAndCall(formatToken(nextToken))
  }

  return (
    <div className="flex flex-wrap-reverse gap-2">
      <AppButton
        size="large"
        variant={canFinish ? "outline" : "default"}
        disabled={isLocked}
        onClick={onSave}
        className={
          canFinish
            ? "flex-[1_1_96px] border-input bg-card px-5 hover:bg-accent dark:bg-card dark:hover:bg-accent"
            : "flex-1 border-0 text-xl"
        }
      >
        {text.save}
      </AppButton>
      {canFinish && (
        <AppButton
          size="large"
          disabled={isLocked || !isQueueKnown}
          onClick={onSaveAndFinish}
          className="h-auto min-h-(--control-lg) flex-[3_1_210px] border-0 px-3 py-2 whitespace-normal"
        >
          <Icon className="size-6" aria-hidden />
          <span className="flex min-w-0 flex-col items-center leading-tight">
            <span className="text-xl/[1.3]">{getLabel()}</span>
            <span className="type-caption leading-[1.3]">
              {text.finishesVisit}
            </span>
          </span>
        </AppButton>
      )}
    </div>
  )
}
