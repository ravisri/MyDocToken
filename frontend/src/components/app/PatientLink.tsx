import type { QueuePatient } from "@shared/queue"
import { cn } from "cn"
import { Link } from "react-router-dom"

import { toBookingPage } from "@/lib/staff-clinic"
import type { TodayQueueText } from "@/pages/today-queue-text"

type PatientLinkProps = {
  patient: QueuePatient
  text: TodayQueueText
  /** Text size and colours. */
  className?: string
}

/** A patient's name on R1. Opens the booking (R4). */
export function PatientLink({
  patient,
  text,
  // The class merger does not know our type-* classes, so a default and not an addition.
  className = "type-label decoration-input hover:text-primary",
}: PatientLinkProps) {
  return (
    <Link
      to={toBookingPage(patient.bookingId)}
      className={cn(
        "block w-fit max-w-full py-0.5 wrap-break-word underline underline-offset-4",
        className
      )}
    >
      {patient.name ?? text.noName}
    </Link>
  )
}
