import type { Booking } from "@shared/bookings"
import { cn } from "cn"
import { Phone } from "lucide-react"

import { appButtonSizes } from "@/components/app/AppButton"
import { DirectionsLink } from "@/components/app/DirectionsLink"
import { ProfileCard } from "@/components/app/ProfileCard"
import { buttonVariants } from "@/components/ui/button"
import { getInitial } from "@/lib/get-initial"
import { getTokenDetails } from "@/lib/token-details"
import { liveQueueText } from "@/pages/live-queue-text"
import { useLanguageStore } from "@/stores/language-store"

const buttonClass =
  "flex-[1_1_8.125rem] border-input bg-card px-3 text-foreground hover:bg-accent dark:bg-card dark:hover:bg-accent"

/** Doctor and clinic, with the way there and a call. */
export function ClinicContactCard({ booking }: { booking: Booking }) {
  const language = useLanguageStore((state) => state.language)
  const text = liveQueueText[language]
  const { doctor, clinic } = booking

  return (
    <ProfileCard>
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-dusk type-heading text-dusk-foreground"
        >
          {getInitial(doctor.name)}
        </span>
        <div className="min-w-0">
          <p className="type-heading wrap-break-word">{doctor.name}</p>
          <p className="type-caption wrap-break-word text-muted-foreground">
            {getTokenDetails(booking, language).place}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 empty:hidden">
        <DirectionsLink
          clinic={clinic}
          variant="outline"
          label={text.directions}
          className={buttonClass}
        />
        {clinic.phone !== null && (
          <a
            href={`tel:${clinic.phone}`}
            className={cn(
              buttonVariants({ variant: "outline" }),
              appButtonSizes.default,
              buttonClass
            )}
          >
            <Phone className="size-5" aria-hidden />
            {text.call}
          </a>
        )}
      </div>
    </ProfileCard>
  )
}
