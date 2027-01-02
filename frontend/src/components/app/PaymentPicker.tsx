import type { ComponentProps } from "react"
import type { WalkInPayment } from "@shared/walk-ins"
import { Banknote, Clock, Smartphone, type LucideIcon } from "lucide-react"

import { ChoicePicker } from "@/components/app/ChoicePicker"

const icons: Record<WalkInPayment, LucideIcon> = {
  CASH: Banknote,
  UPI: Smartphone,
  LATER: Clock,
}

type PaymentPickerProps<Payment extends WalkInPayment> = Omit<
  ComponentProps<typeof ChoicePicker<Payment>>,
  "options"
> & {
  options: readonly Payment[]
  optionLabels: Record<Payment, string>
}

/** How someone at the desk pays. */
export function PaymentPicker<Payment extends WalkInPayment>({
  options,
  optionLabels,
  ...props
}: PaymentPickerProps<Payment>) {
  return (
    <ChoicePicker
      {...props}
      options={options.map((payment) => ({
        value: payment,
        label: optionLabels[payment],
        icon: icons[payment],
      }))}
    />
  )
}
