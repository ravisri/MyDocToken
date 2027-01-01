import type { DoctorCard as Doctor } from "@shared/doctors"
import { cn } from "cn"
import { CalendarDays, ChevronRight, Clock, Ticket, Wallet } from "lucide-react"
import { Link, useLocation } from "react-router-dom"

import { doctorCardText } from "@/components/app/doctor-card-text"
import { specializations } from "@/components/app/specializations"
import type { DoctorLinkState } from "@/lib/doctor-link-state"
import { formatSessionDay, formatTimeRange } from "@/lib/format-session"
import { getInitial } from "@/lib/get-initial"
import { useLanguageStore, type Language } from "@/stores/language-store"

/** From this many tokens down, the card says "Only". */
const FEW_TOKENS = 5

type DoctorCardProps = {
  doctor: Doctor
  /** Today in India, from the same API answer as the doctor. */
  serverDate: string
  showClinic?: boolean
}

/** One doctor in a list. The whole card is a link to the doctor's profile. */
export function DoctorCard({
  doctor,
  serverDate,
  showClinic = false,
}: DoctorCardProps) {
  const language = useLanguageStore((state) => state.language)
  const text = doctorCardText[language]
  const { today } = doctor
  const { pathname } = useLocation()
  const linkState: DoctorLinkState = {
    from: pathname === "/" ? "home" : "doctors",
    distanceKm: doctor.distanceKm,
  }
  const hasSeats = today !== null && today.seatsLeft > 0
  const BandIcon = hasSeats ? Ticket : CalendarDays

  return (
    <Link
      to={`/doctors/${doctor.id}`}
      state={linkState}
      className="flex h-full flex-col overflow-hidden rounded-xl border bg-card text-card-foreground hover:border-primary"
    >
      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-dusk type-heading text-dusk-foreground"
          >
            {getInitial(doctor.name)}
          </span>
          <div className="min-w-0">
            <h3 className="type-heading wrap-break-word">{doctor.name}</h3>
            <p className="type-caption text-muted-foreground">
              {specializations[doctor.specialization].name[language]}
              {doctor.distanceKm !== null &&
                ` · ${doctor.distanceKm} ${text.km}`}
            </p>
            {showClinic && (
              <p className="type-caption wrap-break-word text-muted-foreground">
                {doctor.clinic.name}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 type-caption">
          {today && (
            <p className="flex items-center gap-1">
              <Clock className="size-4 shrink-0 text-primary" aria-hidden />
              {formatTimeRange(today.start, today.end, language)}
            </p>
          )}
          <p className="flex items-center gap-1">
            <Wallet className="size-4 shrink-0 text-primary" aria-hidden />₹
            {doctor.fee.toLocaleString("en-IN")},{" "}
            {text.payment[doctor.paymentMode]}
          </p>
        </div>
      </div>

      <div
        className={cn(
          "mt-auto flex items-center gap-2 px-4 py-3",
          hasSeats ? "bg-secondary text-secondary-foreground" : "bg-muted"
        )}
      >
        <BandIcon className="size-5 shrink-0" aria-hidden />
        <p className="grow type-label">
          {getAvailability(doctor, serverDate, language)}
        </p>
        <ChevronRight className="size-5 shrink-0" aria-hidden />
      </div>
    </Link>
  )
}

/** The bottom line of the card: seats today, or the next open day. */
function getAvailability(
  { today, nextAvailable }: Doctor,
  serverDate: string,
  language: Language
): string {
  const text = doctorCardText[language]
  if (today && today.seatsLeft > 0) {
    return today.seatsLeft <= FEW_TOKENS
      ? text.fewSeatsLeft(today.seatsLeft)
      : text.seatsLeft(today.seatsLeft)
  }

  const nextDay =
    nextAvailable && formatSessionDay(nextAvailable, serverDate, language)
  if (today) return nextDay ? text.fullNext(nextDay) : text.fullToday
  return nextDay ? text.next(nextDay) : text.noOpenDays
}
