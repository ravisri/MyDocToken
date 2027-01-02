import { useId } from "react"
import { SCREENSHOT_TYPES } from "@shared/bookings"
import { Check, ImageUp } from "lucide-react"

import { FieldErrorText } from "@/components/app/FieldErrorText"
import { paymentProofText } from "@/pages/payment-proof-text"
import { useLanguageStore } from "@/stores/language-store"

type ScreenshotPickerProps = {
  name: string
  value: File | null
  /** What is wrong with the file, or that it is missing. */
  error?: string
  onValueChange: (file: File) => void
}

/** A large box that opens the phone's photos. Shows the name of the chosen picture. */
export function ScreenshotPicker({
  name,
  value,
  error,
  onValueChange,
}: ScreenshotPickerProps) {
  const text = paymentProofText[useLanguageStore((state) => state.language)]
  const id = useId()
  const Icon = value ? Check : ImageUp

  return (
    <div>
      <label className="relative flex min-h-20 cursor-pointer items-center gap-3 rounded-lg border-2 border-dashed border-input px-4 py-3 hover:bg-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-focus-visible:outline-solid">
        {/* Covers the box, so that a picture can also be dropped on it. */}
        <input
          type="file"
          name={name}
          accept={SCREENSHOT_TYPES.join(",")}
          aria-label={text.screenshot}
          aria-invalid={error !== undefined}
          aria-describedby={`${id}-file ${id}-error`}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
          onChange={({ target }) => {
            // Empty when the patient closes the photos without choosing: keep the old one.
            const file = target.files?.[0]
            if (file) onValueChange(file)
          }}
        />
        <span
          className={
            value
              ? "flex size-12 shrink-0 items-center justify-center rounded-full bg-success-soft text-success-soft-foreground"
              : "flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground"
          }
        >
          <Icon className="size-5" aria-hidden />
        </span>
        <span id={`${id}-file`} className="min-w-0">
          <span className="block type-label wrap-anywhere">
            {value ? value.name : text.choose}
          </span>
          <span className="block type-caption text-muted-foreground">
            {value ? text.change : text.fromPhotos}
          </span>
        </span>
      </label>
      {/* Always on the page, so that screen readers announce a new message. */}
      <p id={`${id}-error`} role="alert">
        {error && <FieldErrorText>{error}</FieldErrorText>}
      </p>
    </div>
  )
}
