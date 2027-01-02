import { useState } from "react"
import type { ClinicBooking } from "@shared/clinic-bookings"

import { useDoctorAvailability } from "@/api/doctors"
import { AppButton } from "@/components/app/AppButton"
import { DayPicker } from "@/components/app/DayPicker"
import { CardError } from "@/components/app/ProfileCard"
import { SessionPicker } from "@/components/app/SessionPicker"
import { Skeleton } from "@/components/ui/skeleton"
import { findNextOpenSession } from "@/lib/availability"
import { pickSession, type BookingChoice } from "@/lib/booking-choice"
import { formatClock } from "@/lib/format-session"
import { isFailed } from "@/lib/is-failed"
import type { BookingDetailsText } from "@/pages/booking-details-text"
import { bookingText } from "@/pages/booking-text"
import { useLanguageStore } from "@/stores/language-store"

type MoveBookingFormProps = {
  booking: ClinicBooking
  isSaving: boolean
  /** Why moving did not work. */
  problem: string | null
  text: BookingDetailsText
  /** Another day or session was chosen, so an old problem no longer counts. */
  onChoose: () => void
  onMove: (sessionId: string) => void
  onClose: () => void
}

/** Choose another day and session of the same doctor. */
export function MoveBookingForm({
  booking,
  isSaving,
  problem,
  text,
  onChoose,
  onMove,
  onClose,
}: MoveBookingFormProps) {
  const language = useLanguageStore((state) => state.language)
  const pickerText = bookingText[language]
  const query = useDoctorAvailability(booking.doctorId)
  const [choice, setChoice] = useState<BookingChoice | null>(null)

  // Without the session where the booking is now, and without days that then have none.
  const days = (query.data?.days ?? []).flatMap((day) => {
    const sessions = day.sessions.filter(({ id }) => id !== booking.session.id)
    return day.sessions.length > 0 && sessions.length === 0
      ? []
      : [{ ...day, sessions }]
  })
  // Kept from then on: when that session fills up, the form must not jump to another one.
  if (query.data && choice === null) {
    const first = findNextOpenSession({ ...query.data, days })
    if (first) setChoice({ date: first.date, type: first.session.type })
  }

  const sessions = days.find(({ date }) => date === choice?.date)?.sessions
  const session = sessions?.find(({ type }) => type === choice?.type)
  const openSession = session?.status === "OPEN" ? session : undefined

  function choose(next: BookingChoice) {
    onChoose()
    setChoice(next)
  }

  function chooseDay(date: string) {
    const day = days.find((day) => day.date === date)
    const next = pickSession(day?.sessions ?? [], booking.session.type)
    if (next) choose({ date, type: next.type })
  }

  function renderPickers() {
    if (isFailed(query)) {
      return (
        <CardError
          message={text.daysFailed}
          retryLabel={text.tryAgain}
          onRetry={() => void query.refetch()}
        />
      )
    }
    if (!query.data) {
      return (
        <>
          <p role="status" className="sr-only">
            {text.loading}
          </p>
          <Skeleton aria-hidden className="h-80 rounded-lg" />
        </>
      )
    }
    if (!choice) {
      return (
        <p role="status" className="type-body">
          {text.noSessions}
        </p>
      )
    }
    return (
      <>
        <DayPicker
          days={days}
          serverDate={query.data.serverDate}
          value={choice.date}
          isNarrow
          text={pickerText}
          onValueChange={chooseDay}
        />
        <SessionPicker
          sessions={sessions ?? []}
          value={openSession?.type ?? null}
          text={pickerText}
          onValueChange={(type) => choose({ date: choice.date, type })}
        />
        <p
          role="status"
          className="rounded-lg bg-turn-soft px-4 py-3 type-label text-turn-soft-foreground empty:hidden"
        >
          {openSession?.nextToken && openSession.estimatedAt
            ? text.newToken(
                openSession.nextToken,
                formatClock(openSession.estimatedAt, language)
              )
            : // The problem below already says it.
              problem === null && text.sessionClosed}
        </p>
      </>
    )
  }

  return (
    <form
      noValidate
      aria-label={text.move}
      onSubmit={(event) => {
        event.preventDefault()
        if (openSession && !isSaving) onMove(openSession.id)
      }}
      className="flex min-w-0 flex-col gap-4"
    >
      {renderPickers()}
      <p role="alert" className="type-label text-destructive empty:hidden">
        {problem}
      </p>
      <div className="flex flex-wrap gap-3">
        <AppButton
          type="button"
          variant="outline"
          onClick={onClose}
          className="flex-[1_1_7.5rem] border-input bg-card hover:bg-accent dark:bg-card dark:hover:bg-accent"
        >
          {text.close}
        </AppButton>
        {choice && (
          <AppButton
            type="submit"
            disabled={!openSession}
            // Not "disabled" while waiting: that would take the keyboard focus away.
            aria-disabled={isSaving}
            className="flex-[1_1_8.75rem] aria-disabled:cursor-wait aria-disabled:opacity-70"
          >
            {isSaving ? text.saving : text.moveButton}
          </AppButton>
        )}
      </div>
    </form>
  )
}
