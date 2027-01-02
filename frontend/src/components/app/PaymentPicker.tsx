import { useId } from "react"
import type { WalkInPayment } from "@shared/walk-ins"
import { cn } from "cn"
import { Banknote, Clock, Smartphone, type LucideIcon } from "lucide-react"

import { FieldErrorText } from "@/components/app/FieldErrorText"
import type { WalkInText } from "@/pages/walk-in-text"

const options: { value: WalkInPayment; icon: LucideIcon }[] = [
  { value: "CASH", icon: Banknote },
  { value: "UPI", icon: Smartphone },
  { value: "LATER", icon: Clock },
]

type PaymentPickerProps = {
  /** Of the inputs, so the form can move the focus here. */
  name: string
  label: string
  value: WalkInPayment | null
  error?: string
  text: WalkInText
  onValueChange: (value: WalkInPayment) => void
}

/** How someone at the desk pays. */
export function PaymentPicker({
  name,
  label,
  value,
  error,
  text,
  onValueChange,
}: PaymentPickerProps) {
  const errorId = useId()

  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 type-label">{label}</legend>
      <div className="grid grid-cols-3 gap-2">
        {options.map(({ value: option, icon: Icon }) => {
          const checked = option === value
          return (
            <label
              key={option}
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
                value={option}
                checked={checked}
                aria-describedby={error !== undefined ? errorId : undefined}
                onChange={() => onValueChange(option)}
                className="absolute inset-0 size-full cursor-pointer opacity-0"
              />
              <Icon className="size-5 shrink-0" aria-hidden />
              <span className="max-w-full wrap-break-word">
                {text.payment[option]}
              </span>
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
