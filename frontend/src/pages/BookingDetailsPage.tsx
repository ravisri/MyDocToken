import { useEffect, useRef, useState, type ReactNode } from "react"
import type {
  ClinicBooking,
  MovedBooking,
  UndoBookingRequest,
} from "@shared/clinic-bookings"
import { UNDO_SECONDS } from "@shared/undo"
import { cn } from "cn"
import { Link, useParams } from "react-router-dom"

import {
  useChangeBooking,
  useClinicBooking,
  type BookingChange,
} from "@/api/clinic-bookings"
import { usePaymentChecks } from "@/api/payment-checks"
import { AppButton, appButtonSizes } from "@/components/app/AppButton"
import { BookingHistory } from "@/components/app/BookingHistory"
import {
  ChangeBookingCard,
  type ChangeMode,
} from "@/components/app/ChangeBookingCard"
import { ClinicPatientCard } from "@/components/app/ClinicPatientCard"
import { FeeCard } from "@/components/app/FeeCard"
import { MessageCard } from "@/components/app/MessageCard"
import { StaffLayout } from "@/components/app/StaffLayout"
import { TokenTicket } from "@/components/app/TokenTicket"
import { UndoBanner } from "@/components/app/UndoBanner"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError } from "@/lib/api-client"
import { formatFee } from "@/lib/booking-rows"
import { formatClock, formatDay } from "@/lib/format-session"
import { formatToken } from "@/lib/format-token"
import { isFailed } from "@/lib/is-failed"
import {
  RECEPTION_PATH,
  toSessionPage,
  useStaffClinic,
} from "@/lib/staff-clinic"
import {
  bookingDetailsText,
  type BookingDetailsText,
} from "@/pages/booking-details-text"
import { useLanguageStore } from "@/stores/language-store"

/** What was just done. */
type Done =
  /** Can be undone for a moment. */
  | { type: UndoBookingRequest["change"] }
  | { type: "EDITED" | "UNDONE" }
  | ({ type: "MOVED" } & MovedBooking)

/** The part of the card that belongs to a change. Paying and undoing leave an open form alone. */
const modes: Record<BookingChange["type"], ChangeMode | null> = {
  pay: null,
  edit: "edit",
  move: "move",
  cancel: "cancel",
  undo: null,
}

const doneBy = { pay: "PAID", edit: "EDITED", cancel: "CANCELLED" } as const

/** R4. One booking: the reception takes the fee, corrects the patient, or cancels. */
export function BookingDetailsPage() {
  const { bookingId = "" } = useParams()
  // A new booking starts without the messages and the open form of the last one.
  return <BookingDetails key={bookingId} bookingId={bookingId} />
}

function BookingDetails({ bookingId }: { bookingId: string }) {
  const clinic = useStaffClinic()
  const language = useLanguageStore((state) => state.language)
  const text = bookingDetailsText[language]
  const { data: payments } = usePaymentChecks(clinic.id)
  const query = useClinicBooking(clinic.id, bookingId)
  const change = useChangeBooking(clinic.id, bookingId)
  const booking = query.data
  const mainRef = useRef<HTMLElement>(null)
  const messageRef = useRef<HTMLDivElement>(null)

  const [mode, setMode] = useState<ChangeMode>("menu")
  const [done, setDone] = useState<Done | null>(null)
  /** A colleague changed the booking, so the open form is gone. */
  const [wasInterrupted, setWasInterrupted] = useState(false)
  /** Changes with every new message, so the focus moves there each time. */
  const [messageCount, setMessageCount] = useState(0)

  // The pressed button is gone, and on phones the message can be out of sight.
  useEffect(() => {
    if (messageCount > 0) messageRef.current?.focus()
  }, [messageCount])

  // A message without "Undo" goes away after the same time.
  useEffect(() => {
    if (done === null || isUndoable(done)) return
    const timeout = setTimeout(() => setDone(null), UNDO_SECONDS * 1000)
    return () => clearTimeout(timeout)
  }, [done])

  // Otherwise the form would come back by itself when the colleague undoes it.
  if (!change.isPending && booking && !isAllowed(mode, booking)) {
    setMode("menu")
    setWasInterrupted(true)
    setMessageCount((count) => count + 1)
  }

  function save(next: BookingChange) {
    if (change.isPending) return
    setWasInterrupted(false)
    if (next.type !== "undo") setDone(null)
    change.mutate(next, {
      onSuccess: (moved) => {
        if (moved) setDone({ type: "MOVED", ...moved })
        else if (next.type === "undo") setDone({ type: "UNDONE" })
        else if (next.type !== "move") setDone({ type: doneBy[next.type] })
        if (modes[next.type] === mode) setMode("menu")
        setMessageCount((count) => count + 1)
      },
      onError: (error) => {
        // The form shows its own problem, and keeps what was typed.
        if (next.type === "edit" || next.type === "move") return
        // Trying again helps only when the request did not arrive.
        if (next.type === "undo" && isConflict(error)) setDone(null)
        setMessageCount((count) => count + 1)
      },
    })
  }

  function changeMode(next: ChangeMode) {
    if (change.isError) change.reset()
    setWasInterrupted(false)
    setMode(next)
  }

  function endUndo() {
    // The button is about to disappear.
    if (messageRef.current?.contains(document.activeElement)) {
      messageRef.current.focus()
    }
    setDone(null)
  }

  const problem = change.isError
    ? getProblem(change.error, change.variables, text)
    : null
  const isFormProblem =
    (mode === "edit" || mode === "move") && change.variables?.type === mode
  const pageProblem =
    (isFormProblem ? null : problem) ?? (wasInterrupted ? text.changed : null)
  const isToday = booking && booking.session.date === booking.serverDate
  const queuePath = toSessionPage(
    RECEPTION_PATH,
    isToday ? booking.session.id : undefined
  )
  const isNotFound =
    query.error instanceof ApiError &&
    // 422: the address has no real booking ID.
    (query.error.status === 404 || query.error.status === 422)

  function renderContent(): ReactNode {
    if (isNotFound) {
      return (
        <MessageCard title={text.notFound} detail={text.notFoundDetail}>
          <Link
            to={RECEPTION_PATH}
            className={cn(buttonVariants(), appButtonSizes.default)}
          >
            {text.seeQueue}
          </Link>
        </MessageCard>
      )
    }
    if (isFailed(query)) {
      return (
        <MessageCard title={text.loadFailed} detail={text.checkInternet}>
          <AppButton
            onClick={() => {
              void query.refetch()
              mainRef.current?.focus()
            }}
          >
            {text.tryAgain}
          </AppButton>
        </MessageCard>
      )
    }
    if (!booking) return <LoadingBooking text={text} />

    // Phones show one column in the order of the design. There the two column boxes disappear,
    // and "order" places their cards.
    return (
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-6">
        {renderMessages(booking)}
        <div className="contents lg:flex lg:flex-col lg:gap-6">
          {booking.status !== "CANCELLED" && (
            <div className="order-1 lg:order-none">
              <BookingToken booking={booking} text={text} />
            </div>
          )}
          <ClinicPatientCard
            booking={booking}
            text={text}
            className="order-4 lg:order-none"
          />
          <BookingHistory
            booking={booking}
            text={text}
            className="order-5 lg:order-none"
          />
        </div>
        <div className="contents lg:flex lg:flex-col lg:gap-6">
          {(booking.paid || booking.status !== "CANCELLED") && (
            <FeeCard
              booking={booking}
              isSaving={change.isPending}
              text={text}
              className="order-3 lg:order-none"
              onPay={(paidWith) => save({ type: "pay", paidWith })}
            />
          )}
          <ChangeBookingCard
            booking={booking}
            mode={mode}
            isSaving={change.isPending}
            formProblem={isFormProblem ? problem : null}
            text={text}
            className="order-6 lg:order-none"
            onModeChange={changeMode}
            onEdit={(patient) => save({ type: "edit", patient })}
            onMove={(sessionId) => save({ type: "move", sessionId })}
            onCancel={() => save({ type: "cancel" })}
          />
        </div>
      </div>
    )
  }

  function renderMessages({ fee, token, serverDate }: ClinicBooking) {
    const hasMessage = done !== null || pageProblem !== null
    return (
      <div
        ref={messageRef}
        tabIndex={-1}
        className={cn(
          "outline-none",
          // Always on the page, so screen readers notice a new message.
          hasMessage
            ? "order-2 flex scroll-mt-4 flex-col gap-2 lg:order-none lg:col-span-2"
            : "sr-only"
        )}
      >
        <div role="status">
          {done && isUndoable(done) && (
            <UndoBanner
              key={done.type}
              message={
                done.type === "PAID"
                  ? text.markedPaid(formatFee(fee))
                  : text.tokenCancelled(formatToken(token))
              }
              undoLabel={text.undo}
              isUndoing={change.isPending}
              onUndo={() => save({ type: "undo", change: done.type })}
              onEnd={endUndo}
            />
          )}
          {done && !isUndoable(done) && (
            <p className="rounded-lg bg-success-soft px-4 py-3 type-label text-success-soft-foreground">
              {done.type === "EDITED" && text.edited}
              {done.type === "UNDONE" && text.undone}
              {done.type === "MOVED" &&
                text.movedTo(
                  formatDay(done.date, serverDate, language),
                  done.token
                )}
            </p>
          )}
        </div>
        <p
          role="alert"
          className="rounded-lg bg-destructive-soft px-4 py-3 type-label text-destructive-soft-foreground empty:hidden"
        >
          {pageProblem}
        </p>
      </div>
    )
  }

  return (
    <StaffLayout
      clinic={clinic}
      page="queue"
      counts={{ payments: payments?.checks.length ?? 0 }}
      back={{ to: queuePath, label: text.back, desktopLabel: text.queue }}
      title={text.title}
      subtitle={
        booking && !isNotFound && (query.isRefetchError || query.isPaused)
          ? text.refreshFailed
          : undefined
      }
    >
      <main ref={mainRef} tabIndex={-1} className="outline-none">
        {renderContent()}
      </main>
    </StaffLayout>
  )
}

type PartProps = { booking: ClinicBooking; text: BookingDetailsText }

/** The token, about when it is called, and how many people are first. */
function BookingToken({ booking, text }: PartProps) {
  const language = useLanguageStore((state) => state.language)
  const { queueStatus, callsBefore, session, serverDate } = booking
  const isToday = session.date === serverDate
  const day = formatDay(session.date, serverDate, language)

  function getLines(): [title: string, detail: string] {
    if (booking.status === "COMPLETED" || queueStatus === "DONE") {
      return [text.seenByDoctor, day]
    }
    if (queueStatus === "WITH_DOCTOR") return [text.withDoctor, day]
    if (queueStatus === "SKIPPED") return [text.later, text.skippedDetail]
    const place =
      callsBefore === null
        ? ""
        : callsBefore === 0
          ? text.calledNext
          : text.ahead(callsBefore)
    // The estimate is from before they were skipped.
    if (queueStatus === "RETURNED") return [text.later, place]
    return [
      text.about(formatClock(booking.estimatedAt, language)),
      [isToday ? place : `${day}.`, text.estimate].filter(Boolean).join(" "),
    ]
  }

  const [title, detail] = getLines()
  return (
    <TokenTicket
      title={text.ticket}
      label={text.token}
      token={booking.token}
      hasBorder
    >
      <p className="type-heading">{title}</p>
      <p className="type-caption text-muted-foreground">{detail}</p>
    </TokenTicket>
  )
}

function LoadingBooking({ text }: { text: BookingDetailsText }) {
  return (
    <>
      <p role="status" className="sr-only">
        {text.loading}
      </p>
      <div
        aria-hidden
        className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-6"
      >
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-56 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    </>
  )
}

function isUndoable(
  done: Done
): done is Extract<Done, { type: UndoBookingRequest["change"] }> {
  return done.type === "PAID" || done.type === "CANCELLED"
}

/** The booking can still be changed in this way. */
function isAllowed(mode: ChangeMode, booking: ClinicBooking): boolean {
  switch (mode) {
    case "menu":
      return true
    case "edit":
      return booking.canEdit
    case "move":
      return booking.canMove
    case "cancel":
      return booking.canCancel
  }
}

function getProblem(
  error: Error,
  change: BookingChange,
  text: BookingDetailsText
): string {
  const code = error instanceof ApiError ? error.code : null
  if (code === "ALREADY_IN_QUEUE") return text.alreadyInQueue
  if (change.type === "move" && isConflict(error)) {
    return code === "BOOKING_CHANGED" ? text.changed : text.sessionClosed
  }
  if (code === "SEAT_FULL") return text.undoSeatTaken
  if (change.type === "undo") {
    return isConflict(error) ? text.undoTooLate : text.undoFailed
  }
  return isConflict(error) ? text.changed : text.saveFailed
}

/** The server understood the request, but the booking has changed in the meantime. */
function isConflict(error: Error) {
  return error instanceof ApiError && error.status === 409
}
