import type { DoctorProfile } from "@shared/doctors"
import { cn } from "cn"
import { Ticket } from "lucide-react"
import { Link } from "react-router-dom"

import { useDoctorAvailability } from "@/api/doctors"
import { AppButton, appButtonSizes } from "@/components/app/AppButton"
import { buttonVariants } from "@/components/ui/button"
import { findNextOpenSession } from "@/lib/availability"
import type { DoctorProfileText } from "@/pages/doctor-profile-text"

type BookTokenProps = {
  doctor: DoctorProfile
  text: DoctorProfileText
}

/** The button that opens P4, and the line under it. */
export function BookToken({ doctor, text }: BookTokenProps) {
  const { data: availability } = useDoctorAvailability(doctor.id)
  // Booking with UPI payment comes in Batch 2.
  const takesUpi = doctor.paymentMode === "UPI"
  // While the seats load, or if they failed to load, P4 can still show them.
  const hasNoTokens =
    availability !== undefined && findNextOpenSession(availability) === null

  let note = text.estimateNote
  if (takesUpi) note = text.upiNote
  else if (hasNoTokens) note = text.noTokensNote

  const label = (
    <>
      <Ticket className="size-5" aria-hidden />
      {text.book}
    </>
  )

  return (
    <>
      {takesUpi || hasNoTokens ? (
        <AppButton disabled className="w-full">
          {label}
        </AppButton>
      ) : (
        <Link
          to={`/doctors/${doctor.id}/book`}
          // Tells P4 that its back link can be a real "Back".
          state={{ fromProfile: true }}
          className={cn(buttonVariants(), appButtonSizes.default, "w-full")}
        >
          {label}
        </Link>
      )}
      <p className="mt-2 text-center type-caption text-muted-foreground md:mt-4">
        {note}
      </p>
    </>
  )
}
