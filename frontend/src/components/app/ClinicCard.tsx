import type { DoctorProfile } from "@shared/doctors"
import { cn } from "cn"
import { Hospital, Send } from "lucide-react"

import { appButtonSizes } from "@/components/app/AppButton"
import { ProfileCard } from "@/components/app/ProfileCard"
import { buttonVariants } from "@/components/ui/button"
import { DIRECTIONS_URL } from "@/lib/env"
import type { DoctorProfileText } from "@/pages/doctor-profile-text"

type ClinicCardProps = {
  clinic: DoctorProfile["clinic"]
  text: DoctorProfileText
}

/** Where the clinic is. The button is hidden when no map address is set. */
export function ClinicCard({ clinic, text }: ClinicCardProps) {
  const { name, address, area, latitude, longitude } = clinic
  const directionsUrl = DIRECTIONS_URL.replace(
    "{lat}",
    String(latitude)
  ).replace("{lng}", String(longitude))

  return (
    <ProfileCard className="justify-between">
      <div className="flex items-center gap-3">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
          <Hospital className="size-6" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 className="type-heading wrap-break-word">{name}</h2>
          <p className="type-caption wrap-break-word text-muted-foreground">
            {address ? `${address}, ${area}` : area}
          </p>
        </div>
      </div>
      {directionsUrl && (
        <a
          href={directionsUrl}
          target="_blank"
          rel="noreferrer"
          className={cn(
            buttonVariants({ variant: "secondary" }),
            appButtonSizes.default
          )}
        >
          <Send className="size-5" aria-hidden />
          {text.directions}
          <span className="sr-only">({text.newTab})</span>
        </a>
      )}
    </ProfileCard>
  )
}
