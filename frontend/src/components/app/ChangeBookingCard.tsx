import { useEffect, useRef } from "react"
import type { ClinicBooking, EditPatientRequest } from "@shared/clinic-bookings"
import { CalendarClock, ChevronRight, CircleX, Pencil } from "lucide-react"

import { AppButton } from "@/components/app/AppButton"
import { EditPatientForm } from "@/components/app/EditPatientForm"
import { MoveBookingForm } from "@/components/app/MoveBookingForm"
import { ProfileCard } from "@/components/app/ProfileCard"
import { formatFee } from "@/lib/booking-rows"
import { formatDay, formatTimeRange } from "@/lib/format-session"
import { formatToken } from "@/lib/format-token"
import type { BookingDetailsText } from "@/pages/booking-details-text"
import { useLanguageStore } from "@/stores/language-store"

/** What the card shows: the choices, one of the forms, or the question before cancelling. */
export type ChangeMode = "menu" | "edit" | "move" | "cancel"

type ChangeBookingCardProps = {
  booking: ClinicBooking
  mode: ChangeMode
  isSaving: boolean
  /** Why saving the open form did not work. */
  formProblem: string | null
  text: BookingDetailsText
  className?: string
  onModeChange: (mode: ChangeMode) => void
  onEdit: (patient: EditPatientRequest) => void
  onMove: (sessionId: string) => void
  onCancel: () => void
}

const itemClass =
  "flex min-h-13 w-full items-center gap-3 px-1 py-2 text-left type-label not-first:border-t hover:bg-accent"

/** Edit, move or cancel a booking. Says so when it is cancelled. */
export function ChangeBookingCard({
  booking,
  mode,
  isSaving,
  formProblem,
  text,
  className,
  onModeChange,
  onEdit,
  onMove,
  onCancel,
}: ChangeBookingCardProps) {
  const language = useLanguageStore((state) => state.language)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const editRef = useRef<HTMLButtonElement>(null)
  const moveRef = useRef<HTMLButtonElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const lastMode = useRef(mode)

  // The pressed button is gone: go to the new content, or back to the button that opened it.
  useEffect(() => {
    const before = lastMode.current
    if (mode === before) return
    lastMode.current = mode
    const openers = {
      menu: null,
      edit: editRef,
      move: moveRef,
      cancel: cancelRef,
    }
    const target = mode === "menu" ? openers[before] : headingRef
    target?.current?.focus()
  }, [mode])

  const { token, patient, paid, session, serverDate } = booking
  const fee = formatFee(booking.fee)

  function renderContent() {
    if (booking.status === "CANCELLED") {
      return (
        <>
          <h2 className="type-heading">{text.isCancelled}</h2>
          <p className="type-body">
            {session.date >= serverDate && text.seatFree}{" "}
            {paid && text.giveBack(fee)}
          </p>
        </>
      )
    }
    if (mode === "edit" && booking.canEdit) {
      return (
        <>
          <div>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="type-heading outline-none"
            >
              {text.edit}
            </h2>
            <p className="type-caption text-muted-foreground">
              {text.editDetail}
            </p>
          </div>
          <EditPatientForm
            patient={patient}
            isSaving={isSaving}
            problem={formProblem}
            text={text}
            onSave={onEdit}
            onClose={() => onModeChange("menu")}
          />
        </>
      )
    }
    if (mode === "move" && booking.canMove) {
      const day = formatDay(session.date, serverDate, language)
      const time = formatTimeRange(session.start, session.end, language)
      return (
        <>
          <div>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="type-heading outline-none"
            >
              {text.move}
            </h2>
            <p className="type-caption text-muted-foreground">
              {text.moveDetail(`${day}, ${time}`)} {paid && text.paidStays}
            </p>
          </div>
          <MoveBookingForm
            booking={booking}
            isSaving={isSaving}
            problem={formProblem}
            text={text}
            onChoose={() => onModeChange("move")}
            onMove={onMove}
            onClose={() => onModeChange("menu")}
          />
        </>
      )
    }
    if (mode === "cancel" && booking.canCancel) {
      return (
        <>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="type-heading outline-none"
          >
            {text.cancelQuestion(formatToken(token))}
          </h2>
          <p className="type-body wrap-break-word">
            {text.cancelDetail(patient.name ?? text.noName)}{" "}
            {paid ? text.giveBack(fee) : text.nothingToGiveBack}
          </p>
          <div className="flex flex-wrap gap-3">
            <AppButton
              variant="outline"
              onClick={() => onModeChange("menu")}
              className="flex-[1_1_7.5rem] border-input bg-card hover:bg-accent dark:bg-card dark:hover:bg-accent"
            >
              {text.keep}
            </AppButton>
            <AppButton
              aria-disabled={isSaving}
              onClick={() => !isSaving && onCancel()}
              className="flex-[1_1_8.75rem] bg-destructive text-destructive-foreground hover:bg-destructive/90 aria-disabled:cursor-wait aria-disabled:opacity-70"
            >
              {text.cancel}
            </AppButton>
          </div>
        </>
      )
    }
    return (
      <>
        <h2 className="type-heading">{text.change}</h2>
        <div>
          <button
            ref={editRef}
            type="button"
            onClick={() => onModeChange("edit")}
            className={itemClass}
          >
            <Pencil className="size-5 shrink-0 text-primary" aria-hidden />
            <span className="min-w-0 grow">{text.edit}</span>
            <ChevronRight className="size-5 shrink-0" aria-hidden />
          </button>
          {booking.canMove && (
            <button
              ref={moveRef}
              type="button"
              onClick={() => onModeChange("move")}
              className={itemClass}
            >
              <CalendarClock
                className="size-5 shrink-0 text-primary"
                aria-hidden
              />
              <span className="min-w-0 grow">{text.move}</span>
              <ChevronRight className="size-5 shrink-0" aria-hidden />
            </button>
          )}
          {booking.canCancel && (
            <button
              ref={cancelRef}
              type="button"
              onClick={() => onModeChange("cancel")}
              className={`${itemClass} text-destructive`}
            >
              <CircleX className="size-5 shrink-0" aria-hidden />
              <span className="min-w-0 grow">{text.cancel}</span>
            </button>
          )}
        </div>
      </>
    )
  }

  // The patient was seen, or the day is over: nothing is left to change.
  if (booking.status !== "CANCELLED" && !booking.canEdit) return null
  return <ProfileCard className={className}>{renderContent()}</ProfileCard>
}
