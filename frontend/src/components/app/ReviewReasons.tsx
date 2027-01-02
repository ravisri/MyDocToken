import { useId, useState } from "react"
import { cn } from "cn"
import { Ban, CircleCheck, Undo2 } from "lucide-react"

import { AppButton } from "@/components/app/AppButton"
import { FieldErrorText } from "@/components/app/FieldErrorText"
import type { ClinicReviewText } from "@/pages/clinic-review-text"

type ReviewReasonsProps<Reason extends string> = {
  kind: "sendBack" | "block"
  reasons: { value: Reason; label: string }[]
  error?: string
  isSaving: boolean
  text: ClinicReviewText
  onBack: () => void
  onConfirm: (reason: Reason) => void
}

/** Why a clinic is sent back or blocked. The owner reads the chosen reason. */
export function ReviewReasons<Reason extends string>({
  kind,
  reasons,
  error,
  isSaving,
  text,
  onBack,
  onConfirm,
}: ReviewReasonsProps<Reason>) {
  const name = useId()
  const noteId = useId()
  const [chosen, setChosen] = useState<Reason | null>(null)
  const [isMissing, setIsMissing] = useState(false)
  const isBlock = kind === "block"
  const Icon = isBlock ? Ban : Undo2
  const problem = isMissing ? text.chooseReason : error

  return (
    <div className="flex flex-col gap-3">
      <fieldset aria-describedby={noteId} className="min-w-0">
        <legend className="type-heading">
          {isBlock ? text.whyBlock : text.whatToCorrect}
        </legend>
        <p id={noteId} className="mb-4 type-caption text-muted-foreground">
          {isBlock ? text.ownerSeesReason : text.ownerSeesMessage}
        </p>
        <div className="flex flex-col gap-2">
          {reasons.map(({ value, label }) => (
            <label
              key={value}
              className="group relative flex min-h-13 cursor-pointer items-center gap-3 rounded-lg border border-input bg-card px-4 py-2 type-label has-checked:border-primary has-checked:bg-secondary has-checked:text-secondary-foreground has-checked:inset-ring has-checked:inset-ring-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
            >
              <input
                type="radio"
                name={name}
                checked={value === chosen}
                onChange={() => {
                  setChosen(value)
                  setIsMissing(false)
                }}
                className="absolute inset-0 size-full cursor-pointer opacity-0"
              />
              <span className="min-w-0 flex-1">{label}</span>
              <CircleCheck
                className="invisible size-5 shrink-0 group-has-checked:visible"
                aria-hidden
              />
            </label>
          ))}
        </div>
      </fieldset>
      <div role="alert" className="empty:hidden">
        {problem && <FieldErrorText className="mt-0">{problem}</FieldErrorText>}
      </div>
      <div className="flex gap-2">
        <AppButton
          variant="outline"
          aria-disabled={isSaving}
          onClick={() => {
            if (!isSaving) onBack()
          }}
          className="h-auto min-h-(--control) flex-1 border-input bg-card px-2 py-1 whitespace-normal"
        >
          {text.goBack}
        </AppButton>
        <AppButton
          aria-disabled={isSaving}
          onClick={() => {
            if (isSaving) return
            if (chosen === null) setIsMissing(true)
            else onConfirm(chosen)
          }}
          className={cn(
            "h-auto min-h-(--control) flex-2 px-2 py-1 whitespace-normal aria-disabled:cursor-wait aria-disabled:opacity-70",
            isBlock &&
              "bg-destructive text-destructive-foreground hover:bg-destructive/90"
          )}
        >
          <Icon className="size-5" aria-hidden />
          {isSaving ? text.saving : isBlock ? text.blockClinic : text.sendBack}
        </AppButton>
      </div>
    </div>
  )
}
