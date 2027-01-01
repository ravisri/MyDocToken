import { useState } from "react"
import type { Booking } from "@shared/bookings"
import { Check, Download, Share2 } from "lucide-react"

import { AppButton } from "@/components/app/AppButton"
import { ProfileCard } from "@/components/app/ProfileCard"
import { shareBooking } from "@/lib/share-booking"
import { getTokenDetails } from "@/lib/token-details"
import { saveTokenImage } from "@/lib/token-image"
import { tokenText } from "@/pages/token-text"
import { useLanguageStore } from "@/stores/language-store"

type Notice = "saved" | "saveFailed" | "copied" | "shareFailed"

const outlineClass =
  "flex-1 border-input bg-card px-3 text-foreground hover:bg-accent dark:bg-card dark:hover:bg-accent"

/** The receipt, with buttons to save it as a picture or send it to someone. */
export function BookingDetails({ booking }: { booking: Booking }) {
  const language = useLanguageStore((state) => state.language)
  const text = tokenText[language]
  const [notice, setNotice] = useState<Notice | null>(null)
  const { rows } = getTokenDetails(booking, language)

  async function save() {
    setNotice(null)
    try {
      await saveTokenImage(booking, language)
      setNotice("saved")
    } catch {
      setNotice("saveFailed")
    }
  }

  async function share() {
    setNotice(null)
    try {
      const result = await shareBooking(booking, language)
      if (result === "copied") setNotice("copied")
    } catch {
      setNotice("shareFailed")
    }
  }

  return (
    <ProfileCard>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="type-heading">{text.detailsTitle}</h2>
        <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-3 py-[3px] type-caption text-success-soft-foreground">
          <Check className="size-4" aria-hidden />
          {booking.status === "COMPLETED" ? text.completed : text.confirmed}
        </span>
      </div>
      <dl className="type-body">
        {rows.map(({ label, value }) => (
          <div key={label} className="flex justify-between gap-4 py-1.5">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="min-w-0 text-right font-semibold wrap-break-word">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <div>
        <div className="flex gap-2">
          <AppButton
            variant="outline"
            className={outlineClass}
            onClick={() => void save()}
          >
            <Download className="size-5" aria-hidden />
            {text.save}
          </AppButton>
          <AppButton
            variant="outline"
            className={outlineClass}
            onClick={() => void share()}
          >
            <Share2 className="size-5" aria-hidden />
            {text.share}
          </AppButton>
        </div>
        <div role="status">
          {notice && <p className="mt-3 type-caption">{text[notice]}</p>}
        </div>
      </div>
    </ProfileCard>
  )
}
