import { useState, type FormEvent, type ReactNode } from "react"
import {
  SCREENSHOT_MAX_MB,
  SCREENSHOT_TYPES,
  UTR_LENGTH,
} from "@shared/bookings"

import type { PaymentProof } from "@/api/bookings"
import { FormField } from "@/components/app/FormField"
import { ScreenshotPicker } from "@/components/app/ScreenshotPicker"
import { UtrExample } from "@/components/app/UtrExample"
import { UtrInput } from "@/components/app/UtrInput"
import {
  paymentProofText,
  type PaymentProofText,
} from "@/pages/payment-proof-text"
import { useLanguageStore } from "@/stores/language-store"

type PaymentProofFormProps = {
  /** For the send button, which is outside the form. */
  id: string
  fee: number
  /** The server could not read the picture. */
  isScreenshotRefused: boolean
  /** The patient corrects something, so old messages can go. */
  onChange: () => void
  /** Called only when both parts are right. */
  onSend: (proof: PaymentProof) => void
}

/** UTR number and screenshot of a UPI payment. Knows nothing about the timer or the booking. */
export function PaymentProofForm({
  id,
  fee,
  isScreenshotRefused,
  onChange,
  onSend,
}: PaymentProofFormProps) {
  const text = paymentProofText[useLanguageStore((state) => state.language)]
  const [utr, setUtr] = useState("")
  const [screenshot, setScreenshot] = useState<File | null>(null)
  // "Missing" messages show after the first try, and then disappear when corrected.
  const [showErrors, setShowErrors] = useState(false)

  const isUtrWrong = utr.length !== UTR_LENGTH
  const fileError = screenshot && getFileError(screenshot, text)
  const missingError = showErrors && !screenshot ? text.noScreenshot : undefined
  const refusedError = isScreenshotRefused ? text.notPicture : undefined

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setShowErrors(true)
    if (!isUtrWrong && screenshot && !fileError) {
      onSend({ utr, screenshot })
      return
    }
    const firstWrong = isUtrWrong ? "utr" : "screenshot"
    const input = event.currentTarget.elements.namedItem(firstWrong)
    if (input instanceof HTMLElement) input.focus()
  }

  return (
    <form
      id={id}
      noValidate
      onSubmit={handleSubmit}
      aria-label={text.proof}
      className="flex min-w-0 flex-col gap-5 rounded-xl border bg-card px-4 py-5 text-card-foreground md:gap-6 md:p-6"
    >
      {/* Side by side only when each part gets at least 300px. */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(18.75rem,100%),1fr))] items-start gap-5 md:gap-6">
        <div className="flex min-w-0 flex-col gap-3">
          <StepTitle step={1}>{text.utrTitle}</StepTitle>
          <FormField
            label={text.utr}
            hint={text.digits(utr.length, UTR_LENGTH)}
            error={showErrors && isUtrWrong ? text.utrError : undefined}
          >
            {(props) => (
              <UtrInput
                {...props}
                name="utr"
                value={utr}
                onValueChange={(digits) => {
                  onChange()
                  setUtr(digits)
                }}
              />
            )}
          </FormField>
        </div>
        <UtrExample fee={fee} />
      </div>
      <hr />
      <div className="flex min-w-0 flex-col gap-3">
        <StepTitle step={2}>{text.screenshotTitle}</StepTitle>
        <ScreenshotPicker
          name="screenshot"
          value={screenshot}
          error={fileError ?? missingError ?? refusedError}
          onValueChange={(file) => {
            onChange()
            setScreenshot(file)
          }}
        />
      </div>
    </form>
  )
}

function StepTitle({ step, children }: { step: number; children: ReactNode }) {
  return (
    <h2 className="flex items-center gap-3 type-heading">
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary type-label text-primary-foreground"
      >
        {step}
      </span>
      {children}
    </h2>
  )
}

/** Found at once, so nobody waits for an upload that cannot work. */
function getFileError(
  { size, type }: File,
  text: PaymentProofText
): string | undefined {
  // Some phones do not tell the type. Then the server decides.
  if (type !== "" && !SCREENSHOT_TYPES.includes(type)) return text.notPicture
  if (size > SCREENSHOT_MAX_MB * 1024 * 1024) {
    return text.tooLarge(SCREENSHOT_MAX_MB)
  }
  return undefined
}
