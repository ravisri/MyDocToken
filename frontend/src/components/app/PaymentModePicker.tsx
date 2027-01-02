import type { PaymentMode } from "@shared/doctors"
import { cn } from "cn"
import {
  Banknote,
  CircleCheck,
  Smartphone,
  type LucideIcon,
} from "lucide-react"

import type { CompleteProfileText } from "@/pages/complete-profile-text"

type PaymentModePickerProps = {
  value: PaymentMode
  /** Without UPI, paying at the clinic is the only answer. */
  canUseUpi: boolean
  text: CompleteProfileText
  onValueChange: (mode: PaymentMode) => void
}

/** How patients pay this clinic, each way with a short explanation. */
export function PaymentModePicker({
  value,
  canUseUpi,
  text,
  onValueChange,
}: PaymentModePickerProps) {
  const options: {
    mode: PaymentMode
    icon: LucideIcon
    label: string
    detail: string
  }[] = [
    { mode: "UPI", icon: Smartphone, label: text.upi, detail: text.upiDetail },
    {
      mode: "CLINIC",
      icon: Banknote,
      label: text.atClinic,
      detail: text.atClinicDetail,
    },
  ]

  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 type-label">{text.howToPay}</legend>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(15rem,100%),1fr))] gap-2">
        {options
          .filter(({ mode }) => mode !== "UPI" || canUseUpi)
          .map(({ mode, icon: Icon, label, detail }) => {
            const checked = mode === value
            return (
              <label
                key={mode}
                className={cn(
                  "relative flex min-h-18 items-center gap-3 rounded-lg border px-4 py-3 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-focus-visible:outline-solid",
                  checked
                    ? "border-primary bg-secondary text-secondary-foreground inset-ring inset-ring-primary"
                    : "border-input bg-card hover:bg-accent"
                )}
              >
                <input
                  type="radio"
                  name="paymentMode"
                  value={mode}
                  checked={checked}
                  onChange={() => onValueChange(mode)}
                  className="absolute inset-0 size-full cursor-pointer opacity-0"
                />
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-secondary-foreground">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block type-label">{label}</span>
                  <span
                    className={cn(
                      "block type-caption",
                      !checked && "text-muted-foreground"
                    )}
                  >
                    {detail}
                  </span>
                </span>
                <CircleCheck
                  className={cn("size-5 shrink-0", !checked && "invisible")}
                  aria-hidden
                />
              </label>
            )
          })}
      </div>
    </fieldset>
  )
}
