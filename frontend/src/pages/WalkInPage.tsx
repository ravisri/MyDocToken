import { useId, useRef, useState, type ReactNode } from "react"
import type { AddWalkInRequest, WalkIn, WalkInSession } from "@shared/walk-ins"
import { Ticket } from "lucide-react"
import { Link, useLocation, useSearchParams } from "react-router-dom"

import { usePaymentChecks } from "@/api/payment-checks"
import { useAddWalkIn, useUndoWalkIn, useWalkInSessions } from "@/api/walk-ins"
import { AppButton } from "@/components/app/AppButton"
import { AppSelect } from "@/components/app/AppSelect"
import { MessageCard } from "@/components/app/MessageCard"
import { StaffLayout } from "@/components/app/StaffLayout"
import { TokensLeft } from "@/components/app/TokensLeft"
import { TokenTicket } from "@/components/app/TokenTicket"
import {
  emptyWalkIn,
  WalkInForm,
  type WalkInFields,
} from "@/components/app/WalkInForm"
import { WalkInToken } from "@/components/app/WalkInToken"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError } from "@/lib/api-client"
import { formatClock, formatTimeRange } from "@/lib/format-session"
import { isFailed } from "@/lib/is-failed"
import {
  RECEPTION_PATH,
  toSessionPage,
  useStaffClinic,
} from "@/lib/staff-clinic"
import { walkInText, type WalkInText } from "@/pages/walk-in-text"
import { useLanguageStore } from "@/stores/language-store"

/** R2. Gives the next token to someone who came without a booking. */
export function WalkInPage() {
  const clinic = useStaffClinic()
  const language = useLanguageStore((state) => state.language)
  const text = walkInText[language]
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: payments } = usePaymentChecks(clinic.id)
  const query = useWalkInSessions(clinic.id)
  const addWalkIn = useAddWalkIn(clinic.id)
  const undoWalkIn = useUndoWalkIn(clinic.id)
  const formId = useId()
  const mainRef = useRef<HTMLElement>(null)

  const [fields, setFields] = useState<WalkInFields>(emptyWalkIn)
  const [given, setGiven] = useState<WalkIn | null>(null)
  /** The token that was just taken back. */
  const [undone, setUndone] = useState<number | null>(null)
  const [focusForm, setFocusForm] = useState(false)

  // "Walk-in" was pressed in the menu while a token is shown: start with an empty form.
  const { key: visit } = useLocation()
  const [lastVisit, setLastVisit] = useState(visit)
  if (visit !== lastVisit) {
    setLastVisit(visit)
    if (given) {
      setGiven(null)
      setFields(emptyWalkIn)
    }
  }

  // The first choice stays: the page must not jump to the next session while someone types.
  const [firstSessionId, setFirstSessionId] = useState<string | null>(null)
  const sessions = query.data?.sessions
  const sessionId = searchParams.get("session") ?? firstSessionId
  if (sessionId === null && sessions) {
    const first =
      sessions.find(({ status }) => status !== "ENDED") ?? sessions.at(-1)
    if (first) setFirstSessionId(first.id)
  }
  const session = sessions?.find(({ id }) => id === sessionId)
  // A save that is running keeps the form, even when it has just taken the last token.
  const isFormOpen =
    session !== undefined &&
    given === null &&
    (session.status === "OPEN" || addWalkIn.isPending)
  const queuePath = toSessionPage(RECEPTION_PATH, session?.id)

  function chooseSession(id: string | null) {
    setFirstSessionId(null)
    setUndone(null)
    setFocusForm(false)
    addWalkIn.reset()
    setSearchParams(id ? { session: id } : {}, { replace: true })
  }

  function changeFields(next: WalkInFields) {
    if (addWalkIn.isError) addWalkIn.reset()
    setFields(next)
  }

  function giveToken(request: Omit<AddWalkInRequest, "sessionId">) {
    if (!session || addWalkIn.isPending) return
    setUndone(null)
    undoWalkIn.reset()
    addWalkIn.mutate(
      { ...request, sessionId: session.id },
      { onSuccess: setGiven }
    )
  }

  function undo(walkIn: WalkIn) {
    undoWalkIn.mutate(walkIn, {
      onSuccess: () => {
        // What was typed is still in the form, to correct it.
        setGiven(null)
        setUndone(walkIn.token)
        setFocusForm(true)
      },
    })
  }

  function addAnother() {
    setFields(emptyWalkIn)
    setGiven(null)
    setFocusForm(true)
  }

  const problem = addWalkIn.isError && (
    <p role="alert" className="type-label text-destructive">
      {getAddError(addWalkIn.error, text)}{" "}
      {hasCode(addWalkIn.error, "ALREADY_IN_QUEUE") && (
        <Link to={queuePath} className="text-primary underline">
          {text.seeQueue}
        </Link>
      )}
    </p>
  )
  const giveButton = session && (
    <AppButton
      type="submit"
      // On phones the button is outside the form.
      form={formId}
      // Not "disabled" while waiting: that would take the keyboard focus away.
      aria-disabled={addWalkIn.isPending}
      className="w-full aria-disabled:cursor-wait aria-disabled:opacity-70"
    >
      <Ticket className="size-5" aria-hidden />
      {addWalkIn.isPending ? text.saving : text.giveToken(session.nextToken)}
    </AppButton>
  )

  function renderContent(): ReactNode {
    if (given) {
      return (
        <WalkInToken
          key={given.bookingId}
          walkIn={given}
          queuePath={queuePath}
          isUndoing={undoWalkIn.isPending}
          isTooLate={isRefused(undoWalkIn.error)}
          problem={
            undoWalkIn.error &&
            (isRefused(undoWalkIn.error) ? text.undoTooLate : text.undoFailed)
          }
          text={text}
          onUndo={() => undo(given)}
          onAddAnother={addAnother}
        />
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
    if (!sessions) return <LoadingForm text={text} />
    if (sessions.length === 0) {
      return (
        <MessageCard title={text.noSessions} detail={text.noSessionsDetail} />
      )
    }
    // An old link, or the page stayed open until the next day.
    if (!session) {
      return (
        <MessageCard title={text.notToday}>
          <AppButton onClick={() => chooseSession(null)}>
            {text.showToday}
          </AppButton>
        </MessageCard>
      )
    }
    return (
      <>
        {sessions.length > 1 && (
          <AppSelect
            aria-label={text.session}
            value={session.id}
            options={sessions.map(({ id, doctorName, start, end }) => ({
              value: id,
              label: `${doctorName}, ${formatTimeRange(start, end, language)}`,
            }))}
            onValueChange={chooseSession}
            className="w-full lg:w-fit"
          />
        )}
        <p
          role="status"
          className="rounded-lg bg-success-soft px-4 py-3 type-label text-success-soft-foreground empty:hidden"
        >
          {undone !== null && text.undone(undone)}
        </p>
        {isFormOpen ? renderForm(session) : renderClosed(session)}
      </>
    )
  }

  function renderForm(open: WalkInSession) {
    return (
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:grid-rows-[auto_1fr] lg:gap-x-6">
        <div className="min-w-0 lg:col-start-2">
          <TokenTicket
            title={text.nextToken}
            label={text.nextToken}
            token={open.nextToken}
            hasBorder
          >
            <p className="type-heading">
              {text.about(formatClock(open.estimatedAt, language))}
            </p>
            <p className="type-caption text-muted-foreground">
              {open.doctorName}, {text.thisSession[open.type]}
            </p>
          </TokenTicket>
        </div>
        <div className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <WalkInForm
            id={formId}
            clinicId={clinic.id}
            fee={open.fee}
            fields={fields}
            text={text}
            hasFocus={focusForm}
            onFieldsChange={changeFields}
            onSubmit={giveToken}
          >
            <div className="hidden flex-col gap-3 lg:flex">
              {problem}
              {giveButton}
            </div>
          </WalkInForm>
        </div>
        <div className="min-w-0 lg:col-start-2">
          <TokensLeft session={open} text={text} />
        </div>
      </div>
    )
  }

  function renderClosed({ status }: WalkInSession) {
    return status === "FULL" ? (
      <MessageCard
        title={text.full}
        detail={
          hasCode(addWalkIn.error, "SEAT_FULL")
            ? text.seatTaken
            : text.fullDetail
        }
      />
    ) : (
      <MessageCard title={text.ended} detail={text.endedDetail} />
    )
  }

  function renderSubtitle(): ReactNode {
    if (query.data && (query.isRefetchError || query.isPaused)) {
      return text.refreshFailed
    }
    // Phones show the doctor on the ticket. A space keeps the height of the line while loading.
    return (
      <span className="hidden lg:inline">
        {session
          ? `${session.doctorName}, ${text.dayPart[session.type]}${formatTimeRange(session.start, session.end, language)}`
          : "\u00a0"}
      </span>
    )
  }

  return (
    <StaffLayout
      clinic={clinic}
      page="walkIn"
      counts={{ payments: payments?.checks.length ?? 0 }}
      back={{ to: queuePath, label: text.back }}
      title={text.title}
      subtitle={renderSubtitle()}
      actionBar={
        isFormOpen && (
          <div className="flex flex-col gap-2">
            {problem}
            {giveButton}
          </div>
        )
      }
    >
      <main
        ref={mainRef}
        tabIndex={-1}
        className="flex flex-col gap-4 outline-none"
      >
        {renderContent()}
      </main>
    </StaffLayout>
  )
}

function LoadingForm({ text }: { text: WalkInText }) {
  return (
    <>
      <p role="status" className="sr-only">
        {text.loading}
      </p>
      <Skeleton aria-hidden className="h-24 rounded-xl lg:hidden" />
      <Skeleton aria-hidden className="h-96 rounded-xl" />
    </>
  )
}

function getAddError(error: Error, text: WalkInText) {
  if (hasCode(error, "ALREADY_IN_QUEUE")) return text.alreadyInQueue
  if (hasCode(error, "SEAT_FULL")) return text.seatTaken
  if (hasCode(error, "SESSION_CLOSED")) return text.ended
  return text.saveFailed
}

function hasCode(error: Error | null, code: ApiError["code"]) {
  return error instanceof ApiError && error.code === code
}

/** The server understood the request, but it is too late. */
function isRefused(error: Error | null) {
  return (
    error instanceof ApiError && (error.status === 409 || error.status === 404)
  )
}
