import type { ComponentProps } from "react"
import { Minus, Plus } from "lucide-react"

import { AppButton } from "@/components/app/AppButton"
import { AppInput } from "@/components/app/AppInput"
import { toWholeNumber } from "@/lib/clinic-profile"

type NumberStepperProps = Omit<
  ComponentProps<typeof AppInput>,
  "value" | "onChange" | "max" | "className"
> & {
  /** null while the box is empty. */
  value: number | null
  max: number
  lessLabel: string
  moreLabel: string
  onValueChange: (value: number | null) => void
}

/** A number to type, or to change by one with the buttons beside it. */
export function NumberStepper({
  value,
  max,
  lessLabel,
  moreLabel,
  onValueChange,
  ...props
}: NumberStepperProps) {
  const number = value ?? 0

  return (
    <>
      <AppButton
        type="button"
        variant="outline"
        aria-label={lessLabel}
        onClick={() => onValueChange(Math.max(1, number - 1))}
        className={buttonClass}
      >
        <Minus className="size-5" aria-hidden />
      </AppButton>
      <AppInput
        {...props}
        inputMode="numeric"
        autoComplete="off"
        className="w-18 shrink-0 px-2 text-center font-semibold"
        value={value ?? ""}
        onChange={({ target }) =>
          onValueChange(toWholeNumber(target.value, max))
        }
      />
      <AppButton
        type="button"
        variant="outline"
        aria-label={moreLabel}
        onClick={() => onValueChange(Math.min(max, number + 1))}
        className={buttonClass}
      >
        <Plus className="size-5" aria-hidden />
      </AppButton>
    </>
  )
}

const buttonClass =
  "w-(--control) shrink-0 border-input bg-card px-0 hover:bg-accent dark:bg-card dark:hover:bg-accent"
