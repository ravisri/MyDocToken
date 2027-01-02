import type { ClinicBooking } from "@shared/clinic-bookings"
import { cn } from "cn"
import { Phone } from "lucide-react"

import { appButtonSizes } from "@/components/app/AppButton"
import { DetailRows } from "@/components/app/DetailRows"
import { ProfileCard } from "@/components/app/ProfileCard"
import {
  BookingChip,
  FeeDueChip,
  QueueStatusChip,
} from "@/components/app/QueueChips"
import { buttonVariants } from "@/components/ui/button"
import { formatDay, formatTimeRange } from "@/lib/format-session"
import { getInitial } from "@/lib/get-initial"
import { formatPhone } from "@/lib/phone"
import type { BookingDetailsText } from "@/pages/booking-details-text"
import { patientDetailsText } from "@/pages/patient-details-text"
import { todayQueueText } from "@/pages/today-queue-text"
import { useLanguageStore } from "@/stores/language-store"

type ClinicPatientCardProps = {
  booking: ClinicBooking
  text: BookingDetailsText
  className?: string
}

/** Who a booking is for, as the reception sees it, with a way to call them. */
export function ClinicPatientCard({
  booking,
  text,
  className,
}: ClinicPatientCardProps) {
  const language = useLanguageStore((state) => state.language)
  const queueText = todayQueueText[language]
  const { patient, problems, session, serverDate } = booking
  const problemNames = patientDetailsText[language].problem

  const rows = [
    {
      label: text.phone,
      value: patient.phone && `+91 ${formatPhone(patient.phone)}`,
    },
    {
      label: text.problem,
      value: problems.map((problem) => problemNames[problem]).join(", "),
    },
    { label: text.doctor, value: booking.doctorName },
    {
      label: text.session,
      value: `${formatDay(session.date, serverDate, language)}, ${formatTimeRange(session.start, session.end, language)}`,
    },
    { label: text.ref, value: booking.ref },
  ].filter(({ value }) => value)

  return (
    <ProfileCard className={className}>
      <div className="flex items-center gap-3">
        {patient.name && (
          <span
            aria-hidden
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-dusk type-heading text-dusk-foreground"
          >
            {getInitial(patient.name)}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h2 className="type-heading wrap-break-word">
            {patient.name ?? queueText.noName}
          </h2>
          {patient.age !== null && (
            <p className="type-caption text-muted-foreground">
              {queueText.age(patient.age)}
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 empty:hidden">
        <StatusChip booking={booking} text={text} />
        {booking.isWalkIn && (
          <BookingChip look="walkIn">{text.walkIn}</BookingChip>
        )}
        {booking.paid ? (
          <BookingChip look="paid">{queueText.paid}</BookingChip>
        ) : (
          booking.status !== "CANCELLED" && (
            <FeeDueChip patient={{ feeDue: booking.fee }} text={queueText} />
          )
        )}
      </div>
      <div className="border-t pt-2">
        <DetailRows rows={rows} />
      </div>
      {patient.phone && (
        <a
          href={`tel:+91${patient.phone}`}
          className={cn(
            buttonVariants({ variant: "outline" }),
            appButtonSizes.default,
            "border-input bg-card text-foreground hover:bg-accent dark:bg-card dark:hover:bg-accent"
          )}
        >
          <Phone className="size-5" aria-hidden />
          {text.call}
        </a>
      )}
    </ProfileCard>
  )
}

type StatusChipProps = Pick<ClinicPatientCardProps, "booking" | "text">

function StatusChip({ booking, text }: StatusChipProps) {
  const queueText = todayQueueText[useLanguageStore((state) => state.language)]
  const { status, queueStatus, callsBefore, session, serverDate } = booking

  if (status === "CANCELLED") {
    return <BookingChip look="cancelled">{text.cancelled}</BookingChip>
  }
  if (status === "COMPLETED" || queueStatus === "DONE") {
    return <BookingChip look="seen">{text.seen}</BookingChip>
  }
  // Before the day, nobody could have arrived.
  if (session.date > serverDate) return null
  return (
    <QueueStatusChip
      patient={{ status: queueStatus, callsBefore }}
      text={queueText}
    />
  )
}
