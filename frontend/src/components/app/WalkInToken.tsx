import { useEffect, useRef, useState } from "react"
import { UNDO_SECONDS } from "@shared/undo"
import type { WalkIn } from "@shared/walk-ins"
import { cn } from "cn"
import { CircleCheck, ListOrdered, Undo2, UserPlus } from "lucide-react"
import { Link } from "react-router-dom"

import { AppButton, appButtonSizes } from "@/components/app/AppButton"
import { buttonVariants } from "@/components/ui/button"
import { formatFee } from "@/lib/booking-rows"
import { formatClock } from "@/lib/format-session"
import type { WalkInText } from "@/pages/walk-in-text"
import { useLanguageStore } from "@/stores/language-store"

type WalkInTokenProps = {
  walkIn: WalkIn
  /** R1 with the session of this token. */
  queuePath: string
  isUndoing: boolean
  /** The server says it is too late. */
  isTooLate: boolean
  /** Why "Undo" did not work. */
  problem: string | null
  text: WalkInText
  onUndo: () => void
  onAddAnother: () => void
}

/** The token that was just given, large enough to show it over the desk. */
export function WalkInToken({
  walkIn,
  queuePath,
  isUndoing,
  isTooLate,
  problem,
  text,
  onUndo,
  onAddAnother,
}: WalkInTokenProps) {
  const language = useLanguageStore((state) => state.language)
  const cardRef = useRef<HTMLElement>(null)
  const undoRef = useRef<HTMLButtonElement>(null)
  const [isTimeOver, setIsTimeOver] = useState(false)
  const canUndo = !isTimeOver && !isTooLate

  // The form with the pressed button is gone.
  useEffect(() => cardRef.current?.focus(), [])

  useEffect(() => {
    // Wait for the answer first.
    if (isUndoing) return
    const timeout = setTimeout(() => {
      // The button is about to disappear.
      if (document.activeElement === undoRef.current) cardRef.current?.focus()
      setIsTimeOver(true)
    }, UNDO_SECONDS * 1000)
    return () => clearTimeout(timeout)
  }, [isUndoing])

  return (
    <section
      ref={cardRef}
      tabIndex={-1}
      aria-label={text.tokenGiven}
      className="w-full overflow-hidden rounded-xl border bg-card text-card-foreground outline-none lg:max-w-120"
    >
      <div
        role="status"
        className="bg-turn px-4 py-6 text-center text-turn-foreground"
      >
        <p className="type-label wrap-anywhere">{text.tokenFor(walkIn.name)}</p>
        <p className="type-token tabular-nums">{walkIn.token}</p>
        <p className="type-heading">
          {text.about(formatClock(walkIn.estimatedAt, language))}
        </p>
      </div>
      <div className="flex flex-col gap-4 px-4 pt-5 pb-4">
        <p className="flex gap-3 type-body">
          <CircleCheck
            className="mt-1 size-5 shrink-0 text-success"
            aria-hidden
          />
          <span>
            {text.checkedIn} {text.paid[walkIn.payment](formatFee(walkIn.fee))}
          </span>
        </p>
        <p role="alert" className="type-label text-destructive empty:hidden">
          {problem}
        </p>
        <AppButton onClick={onAddAnother}>
          <UserPlus className="size-5" aria-hidden />
          {text.addAnother}
        </AppButton>
        <div className="flex gap-2">
          {canUndo && (
            <AppButton
              ref={undoRef}
              variant="secondary"
              // Not "disabled" while waiting: that would take the keyboard focus away.
              aria-disabled={isUndoing}
              onClick={() => !isUndoing && onUndo()}
              className="min-w-0 flex-1 px-2 aria-disabled:cursor-wait aria-disabled:opacity-70"
            >
              <Undo2 className="size-5" aria-hidden />
              {text.undo}
            </AppButton>
          )}
          <Link
            to={queuePath}
            className={cn(
              buttonVariants({ variant: "secondary" }),
              appButtonSizes.default,
              "min-w-0 flex-1 px-2"
            )}
          >
            <ListOrdered className="size-5" aria-hidden />
            {text.seeQueue}
          </Link>
        </div>
      </div>
    </section>
  )
}
