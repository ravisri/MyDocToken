import type { DoctorProfile } from "@shared/doctors"
import { Hospital } from "lucide-react"

import { DirectionsLink } from "@/components/app/DirectionsLink"
import { ProfileCard } from "@/components/app/ProfileCard"

/** Where the clinic is. */
export function ClinicCard({ clinic }: { clinic: DoctorProfile["clinic"] }) {
  const { name, address, area } = clinic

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
      <DirectionsLink clinic={clinic} variant="secondary" />
    </ProfileCard>
  )
}
