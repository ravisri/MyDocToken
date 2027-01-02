import { useId } from "react"
import { cn } from "cn"
import type { LucideIcon } from "lucide-react"

import { FieldErrorText } from "@/components/app/FieldErrorText"

type ChoicePickerProps<Value extends string> = {
  /** Of the inputs, so the form can move the focus here. */
  name: string
  label: string
  /** For screen readers only, when the page already shows the question. */
  isLabelHidden?: boolean
  options: readonly { value: Value; label: string; icon: LucideIcon }[]
  value: Value | null
  error?: string
  onValueChange: (value: Value) => void
}

/** A question with a few answers side by side, each with an icon. */
export function ChoicePicker<Value extends string>({
  name,
  label,
  isLabelHidden = false,
  options,
  value,
  error,
  onValueChange,
}: ChoicePickerProps<Value>) {
  const errorId = useId()

  return (
    <fieldset className="min-w-0">
      <legend className={isLabelHidden ? "sr-only" : "mb-1 type-label"}>
        {label}
      </legend>
      <div className="grid auto-cols-fr grid-flow-col gap-2">
        {options.map((option) => {
          const Icon = option.icon
          const checked = option.value === value
          return (
            <label
              key={option.value}
              className={cn(
                "relative flex min-h-(--control-lg) min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg border p-2 text-center type-label has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
                checked
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input bg-card hover:bg-accent",
                error !== undefined && "border-destructive"
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={checked}
                aria-describedby={error !== undefined ? errorId : undefined}
                onChange={() => onValueChange(option.value)}
                className="absolute inset-0 size-full cursor-pointer opacity-0"
              />
              <Icon className="size-5 shrink-0" aria-hidden />
              <span className="max-w-full wrap-break-word">{option.label}</span>
            </label>
          )
        })}
      </div>
      {error !== undefined && (
        <p id={errorId}>
          <FieldErrorText>{error}</FieldErrorText>
        </p>
      )}
    </fieldset>
  )
}
