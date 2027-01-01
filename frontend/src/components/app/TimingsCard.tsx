import type { DoctorProfile } from "@shared/doctors"
import { cn } from "cn"
import { Sun, Sunset } from "lucide-react"

import { useDoctorAvailability } from "@/api/doctors"
import { ProfileCard } from "@/components/app/ProfileCard"
import { getTodaySessions } from "@/lib/availability"
import { formatTimeRange, formatWeekdays } from "@/lib/format-session"
import type { DoctorProfileText } from "@/pages/doctor-profile-text"
import { useLanguageStore } from "@/stores/language-store"

const sessionIcons = { MORNING: Sun, EVENING: Sunset }
const ALL_WEEKDAYS = [0, 1, 2, 3, 4, 5, 6]
/** With more closed days than this, the list of open days already says enough. */
const MAX_CLOSED_DAYS = 2

type TimingsCardProps = {
  doctorId: string
  timings: DoctorProfile["timings"]
  text: DoctorProfileText
}

/** The days and hours the doctor usually works. */
export function TimingsCard({ doctorId, timings, text }: TimingsCardProps) {
  const language = useLanguageStore((state) => state.language)
  const { weekdays, sessions } = timings
  const closedDays = ALL_WEEKDAYS.filter((day) => !weekdays.includes(day))

  return (
    <ProfileCard>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="type-heading">{text.timings}</h2>
        <TodayChip doctorId={doctorId} text={text} />
      </div>
      <p className="type-body">
        {weekdays.length > 0
          ? formatWeekdays(weekdays, language)
          : text.noTimings}
      </p>
      {sessions.length > 0 && (
        <ul className="flex gap-2">
          {sessions.map(({ type, start, end }) => {
            const Icon = sessionIcons[type]
            return (
              <li
                key={type}
                className="min-w-0 flex-1 rounded-md bg-accent p-3 text-accent-foreground"
              >
                <Icon className="size-5 text-primary" aria-hidden />
                <p className="type-label">{text.session[type]}</p>
                <p className="type-caption">
                  {formatTimeRange(start, end, language, {
                    withDayPart: false,
                  })}
                </p>
              </li>
            )
          })}
        </ul>
      )}
      {closedDays.length > 0 && closedDays.length <= MAX_CLOSED_DAYS && (
        <p className="type-caption text-muted-foreground">
          {text.closedOn(formatWeekdays(closedDays, language))}
        </p>
      )}
    </ProfileCard>
  )
}

type TodayChipProps = { doctorId: string; text: DoctorProfileText }

/** Stays empty until the seats are loaded. SeatsCard shows the error if that fails. */
function TodayChip({ doctorId, text }: TodayChipProps) {
  const { data } = useDoctorAvailability(doctorId)
  if (!data) return null

  const sessions = getTodaySessions(data)
  const isOpen = sessions.some(({ status }) => status !== "ENDED")
  const closedLabel = sessions.length > 0 ? text.closedNow : text.closedToday

  return (
    <span
      className={cn(
        "rounded-full px-3 py-0.75 type-caption",
        isOpen
          ? "bg-success-soft text-success-soft-foreground"
          : "bg-muted text-foreground"
      )}
    >
      {isOpen ? text.openToday : closedLabel}
    </span>
  )
}
