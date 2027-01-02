import { SCREENSHOT_TYPES } from "@shared/bookings"
import { ImageUp } from "lucide-react"

import { FileBox } from "@/components/app/FileBox"
import { paymentProofText } from "@/pages/payment-proof-text"
import { useLanguageStore } from "@/stores/language-store"

type ScreenshotPickerProps = {
  name: string
  value: File | null
  /** What is wrong with the file, or that it is missing. */
  error?: string
  onValueChange: (file: File) => void
}

/** The screenshot of a payment, from the phone's photos. */
export function ScreenshotPicker({
  name,
  value,
  error,
  onValueChange,
}: ScreenshotPickerProps) {
  const text = paymentProofText[useLanguageStore((state) => state.language)]

  return (
    <FileBox
      name={name}
      accept={SCREENSHOT_TYPES}
      label={text.screenshot}
      fileName={value?.name ?? null}
      icon={ImageUp}
      emptyTitle={text.choose}
      emptyDetail={text.fromPhotos}
      chosenDetail={text.change}
      error={error}
      onFileChoose={onValueChange}
    />
  )
}
