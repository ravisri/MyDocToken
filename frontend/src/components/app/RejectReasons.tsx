import { useId } from "react"
import type { PaymentRejection } from "@shared/bookings"

import type { PaymentChecksText } from "@/pages/payment-checks-text"

type RejectReasonsProps = {
  value: PaymentRejection
  text: PaymentChecksText
  onValueChange: (value: PaymentRejection) => void
}

const reasons: PaymentRejection[] = [
  "UTR_NOT_FOUND",
  "AMOUNT_DIFFERENT",
  "SCREENSHOT_UNCLEAR",
]

/** Why a payment is rejected. Opens after "Reject", so the focus moves here. */
export function RejectReasons({
  value,
  text,
  onValueChange,
}: RejectReasonsProps) {
  const name = useId()
  const noteId = useId()

  return (
    <fieldset aria-describedby={noteId} className="min-w-0">
      <legend className="mb-1 type-heading">{text.why}</legend>
      <p id={noteId} className="mb-3 type-caption text-muted-foreground">
        {text.patientSees}
      </p>
      <div className="flex flex-col gap-2">
        {reasons.map((reason) => (
          <label
            key={reason}
            className="flex min-h-(--control) cursor-pointer items-center gap-3 rounded-lg border border-input bg-card px-3 py-2 type-body has-checked:border-primary has-checked:bg-secondary has-checked:text-secondary-foreground has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
          >
            <input
              type="radio"
              name={name}
              checked={reason === value}
              onChange={() => onValueChange(reason)}
              autoFocus={reason === value}
              className="size-5 shrink-0 accent-primary outline-none"
            />
            {text.reasons[reason]}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
