import { useEffect, useEffectEvent } from "react"
import { UNDO_SECONDS } from "@shared/payment-checks"
import { Undo2 } from "lucide-react"

import { AppButton } from "@/components/app/AppButton"

type UndoBannerProps = {
  message: string
  undoLabel: string
  isUndoing: boolean
  onUndo: () => void
  /** The time to undo is over. */
  onEnd: () => void
}

/** What was just done, with a way back. Give it a new "key" for each action. */
export function UndoBanner({
  message,
  undoLabel,
  isUndoing,
  onUndo,
  onEnd,
}: UndoBannerProps) {
  const handleEnd = useEffectEvent(onEnd)

  useEffect(() => {
    // Wait for the answer first.
    if (isUndoing) return
    const timeout = setTimeout(() => handleEnd(), UNDO_SECONDS * 1000)
    return () => clearTimeout(timeout)
  }, [isUndoing])

  return (
    <div className="flex items-center gap-3 rounded-lg bg-success-soft py-1 pr-1 pl-4 text-success-soft-foreground">
      <p className="min-w-0 flex-1 type-label wrap-break-word">{message}</p>
      <AppButton
        variant="ghost"
        disabled={isUndoing}
        onClick={onUndo}
        className="shrink-0 px-3 text-inherit hover:bg-card/50 hover:text-inherit disabled:bg-transparent dark:hover:bg-card/50"
      >
        <Undo2 className="size-5" aria-hidden />
        {undoLabel}
      </AppButton>
    </div>
  )
}
