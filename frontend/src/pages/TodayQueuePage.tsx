import { useEffect, useRef, useState, type ReactNode } from "react"
import type {
  ClinicQueueResponse,
  QueueAction,
  QueuePatient,
  QueueSession,
} from "@shared/queue"
import { cn } from "cn"
import { ChevronRight, Search, UserPlus } from "lucide-react"
import { Link, useSearchParams } from "react-router-dom"

import { usePaymentChecks } from "@/api/payment-checks"
import { useChangeQueue, useClinicQueue } from "@/api/queue"
import { AppButton, appButtonSizes } from "@/components/app/AppButton"
import { AppInput } from "@/components/app/AppInput"
import { AppSelect } from "@/components/app/AppSelect"
import { CurrentTokenCard } from "@/components/app/CurrentTokenCard"
import { MessageCard } from "@/components/app/MessageCard"
import { QueueFilter } from "@/components/app/QueueFilter"
import { QueueList } from "@/components/app/QueueList"
import { QueueTable } from "@/components/app/QueueTable"
import { StaffLayout } from "@/components/app/StaffLayout"
import { TokenBird } from "@/components/app/TokenBird"
import { UndoBanner } from "@/components/app/UndoBanner"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError } from "@/lib/api-client"
import { formatClock, formatTimeRange } from "@/lib/format-session"
import { formatToken } from "@/lib/format-token"
import { isFailed } from "@/lib/is-failed"
import { filterQueue, type QueueFilterName } from "@/lib/queue-filter"
import {
  toBookingPage,
  toSessionPage,
  useStaffClinic,
  WALK_IN_PATH,
} from "@/lib/staff-clinic"
import { todayQueueText, type TodayQueueText } from "@/pages/today-queue-text"
import { useLanguageStore, type Language } from "@/stores/language-store"

/** The last change, while it can be undone. */
type Change = { patient: QueuePatient; action: QueueAction }

/** An error floats over the page, so it goes away by itself. */
const ERROR_MS = 10_000

/** R1. The reception checks patients in, and sees who is with the doctor and who is next. */
export function TodayQueuePage() {
  const clinic = useStaffClinic()
  const language = useLanguageStore((state) => state.language)
  const text = todayQueueText[language]
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: payments } = usePaymentChecks(clinic.id)
  const change = useChangeQueue(clinic.id)
  const mainRef = useRef<HTMLElement>(null)

  // The session that the server chose first. Doctors often finish late, so the page must not
  // jump to the next session when the time of this one is over.
  const [firstSessionId, setFirstSessionId] = useState<string | null>(null)
  const sessionId = searchParams.get("session") ?? firstSessionId
  const query = useClinicQueue(clinic.id, sessionId)
  const queue = query.data
  if (firstSessionId === null && queue?.sessionId) {
    setFirstSessionId(queue.sessionId)
  }

  const [filter, setFilter] = useState<QueueFilterName>("all")
  const [search, setSearch] = useState("")
  const [lastChange, setLastChange] = useState<Change | null>(null)
  /** Whose row gets the focus. A new object each time, so the same patient works twice. */
  const [focusOn, setFocusOn] = useState<{ bookingId: string } | null>(null)

  // The pressed button is gone, so keep the focus on the patient, or on the page when a filter
  // hides them.
  useEffect(() => {
    if (!focusOn) return
    const rows = mainRef.current?.querySelectorAll<HTMLElement>(
      `[data-booking="${focusOn.bookingId}"]`
    )
    // The list and the table are both on the page. Only one is visible.
    const row = [...(rows ?? [])].find((item) => item.offsetParent !== null)
    const target = row ?? mainRef.current
    target?.focus({ preventScroll: true })
  }, [focusOn])

  const { error: changeError, reset: resetChange } = change
  useEffect(() => {
    if (!changeError) return
    const timeout = setTimeout(resetChange, ERROR_MS)
    return () => clearTimeout(timeout)
  }, [changeError, resetChange])

  function changeQueue(patient: QueuePatient, action: QueueAction) {
    setLastChange(null)
    change.mutate(
      { patient, action },
      {
        onSuccess: () => {
          setLastChange({ patient, action })
          setFocusOn(patient)
        },
      }
    )
  }

  function undoChange({ patient }: Change) {
    change.mutate(
      { patient, action: "undo" },
      {
        onSuccess: () => {
          setLastChange(null)
          setFocusOn(patient)
        },
        onError: (error) => {
          // Trying again helps only when the request did not arrive.
          if (isConflict(error)) setLastChange(null)
        },
      }
    )
  }

  function chooseSession(id: string | null) {
    setFirstSessionId(null)
    setLastChange(null)
    setSearch("")
    change.reset()
    setSearchParams(id ? { session: id } : {}, { replace: true })
  }

  const session = queue?.sessions.find(({ id }) => id === queue.sessionId)
  // While another session loads, the old answer is still here.
  const isSwitching = sessionId !== null && queue?.sessionId !== sessionId
  // An old link, or the page stayed open until the next day.
  const isNotToday =
    query.error instanceof ApiError && query.error.status === 404

  function renderContent(): ReactNode {
    if (isNotToday) {
      return (
        <MessageCard title={text.notToday}>
          <AppButton onClick={() => chooseSession(null)}>
            {text.showToday}
          </AppButton>
        </MessageCard>
      )
    }
    if (isFailed(query) && (!queue || isSwitching)) {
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
    if (!queue) return <LoadingQueue text={text} />
    if (!session) {
      return (
        <MessageCard title={text.noSessions} detail={text.noSessionsDetail} />
      )
    }
    return (
      <>
        {queue.sessions.length > 1 && (
          <AppSelect
            aria-label={text.session}
            value={sessionId ?? session.id}
            options={queue.sessions.map((item) => ({
              value: item.id,
              label: formatSessionName(item, language),
            }))}
            onValueChange={chooseSession}
            className="w-full lg:w-fit"
          />
        )}
        {isSwitching ? (
          <LoadingQueue text={text} />
        ) : (
          <>
            <Summary queue={queue} text={text} />
            {queue.withoutDetails.map(({ bookingId, token }) => (
              <Link
                key={bookingId}
                to={toBookingPage(bookingId)}
                className="flex min-h-(--control) items-center gap-3 rounded-lg bg-warning-soft px-4 py-3 type-label text-warning-soft-foreground"
              >
                <UserPlus className="size-5 shrink-0" aria-hidden />
                <span className="min-w-0 flex-1">
                  {text.addDetails(formatToken(token))}
                </span>
                <ChevronRight className="size-5 shrink-0" aria-hidden />
              </Link>
            ))}
            {queue.patients.length === 0 ? (
              <EmptyQueue hasSeen={queue.counts.seen > 0} text={text} />
            ) : (
              renderPatients(queue.patients)
            )}
          </>
        )}
      </>
    )
  }

  function renderPatients(patients: QueuePatient[]) {
    const found = filterQueue(patients, filter, search)
    const listProps = {
      isLocked: change.isPending,
      text,
      onAction: changeQueue,
    }

    return (
      <>
        <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-6 lg:gap-y-3">
          <div className="relative lg:order-2 lg:min-w-55 lg:flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-primary"
              aria-hidden
            />
            <AppInput
              type="search"
              autoComplete="off"
              aria-label={text.find}
              placeholder={text.findExample}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-11"
            />
          </div>
          <QueueFilter value={filter} text={text} onValueChange={setFilter} />
        </div>
        <div className="xl:hidden">
          <QueueList
            // The yellow card already shows this patient, so only a search needs them here.
            patients={found.filter(
              ({ status }) => status !== "WITH_DOCTOR" || search.trim() !== ""
            )}
            {...listProps}
          />
        </div>
        {found.length > 0 && (
          <div className="hidden xl:block">
            <QueueTable patients={found} {...listProps} />
          </div>
        )}
        <p
          role="status"
          className="rounded-xl border bg-card p-6 text-center type-body empty:hidden"
        >
          {found.length === 0 &&
            (search.trim() ? text.nothingFound : text.filterEmpty)}
        </p>
      </>
    )
  }

  function getMessage({ patient, action }: Change) {
    const name = patient.name ?? text.noName
    // Their place now, from the newest list.
    const callsBefore = queue?.patients.find(
      ({ bookingId }) => bookingId === patient.bookingId
    )?.callsBefore
    if (action !== "return" || callsBefore == null) {
      return text.done[action](name)
    }
    return callsBefore > 0
      ? text.calledAfter(name, callsBefore)
      : text.calledNext(name)
  }

  function renderSubtitle(): ReactNode {
    // A space keeps the height of the line while loading.
    if (!queue || !session || isSwitching || isNotToday) return "\u00a0"
    if (query.isRefetchError || query.isPaused) return text.refreshFailed
    return (
      <>
        {session.doctorName},{" "}
        <span className="hidden lg:inline">{text.dayPart[session.type]}</span>
        {formatTimeRange(session.start, session.end, language)}
        <span className="hidden lg:inline">
          . {text.updated(formatClock(queue.serverNow, language))}
        </span>
      </>
    )
  }

  const addWalkIn = (
    <Link
      to={toSessionPage(WALK_IN_PATH, session?.id)}
      className={cn(buttonVariants(), appButtonSizes.default, "w-full")}
    >
      <UserPlus className="size-5" aria-hidden />
      {text.addWalkIn}
    </Link>
  )

  return (
    <StaffLayout
      clinic={clinic}
      page="queue"
      counts={{ payments: payments?.checks.length ?? 0 }}
      title={text.title}
      subtitle={renderSubtitle()}
      titleAction={addWalkIn}
      actionBar={addWalkIn}
    >
      <main
        ref={mainRef}
        tabIndex={-1}
        // The space at the end lets the last patient scroll clear of the floating message.
        className="flex flex-col gap-4 pb-16 outline-none lg:gap-5"
      >
        {/* Floats above the page, so the list never moves under a finger that is about to press a
            button. Phone: above "Add walk-in". Desktop: bottom left, where the table has
            no buttons. */}
        <div className="fixed inset-x-4 bottom-[calc(9.25rem+env(safe-area-inset-bottom))] z-20 mx-auto flex max-w-xl flex-col gap-2 *:rounded-lg *:not-empty:shadow-float lg:inset-x-auto lg:bottom-6 lg:left-72 lg:w-[min(30rem,40vw)]">
          <div role="status">
            {lastChange && (
              <UndoBanner
                key={`${lastChange.patient.bookingId} ${lastChange.action}`}
                message={getMessage(lastChange)}
                undoLabel={text.undo}
                isUndoing={change.isPending}
                onUndo={() => undoChange(lastChange)}
                onEnd={() => setLastChange(null)}
              />
            )}
          </div>
          <p
            role="alert"
            className="bg-destructive-soft px-4 py-3 type-label text-destructive-soft-foreground empty:hidden"
          >
            {change.isError &&
              getChangeError(
                change.error,
                change.variables.action === "undo",
                text
              )}
          </p>
        </div>
        {renderContent()}
      </main>
    </StaffLayout>
  )
}

/** The current token, and how many people are where. */
function Summary({
  queue: { patients, nextToken, counts },
  text,
}: {
  queue: ClinicQueueResponse
  text: TodayQueueText
}) {
  return (
    <div className="grid grid-cols-3 gap-x-2 gap-y-4 lg:grid-cols-[2.75fr_1fr_1fr_1fr] lg:gap-3">
      <CurrentTokenCard
        current={patients.find(({ status }) => status === "WITH_DOCTOR")}
        nextToken={nextToken}
        text={text}
        className="col-span-3 min-w-0 lg:col-span-1"
      />
      {(["waiting", "notArrived", "seen"] as const).map((name) => (
        <div
          key={name}
          className="flex min-w-0 flex-col justify-center rounded-lg border bg-card p-3 text-card-foreground lg:px-4"
        >
          <p className="type-heading tabular-nums">{counts[name]}</p>
          <p className="type-caption wrap-break-word text-muted-foreground">
            {text[name]}
          </p>
        </div>
      ))}
    </div>
  )
}

function LoadingQueue({ text }: { text: TodayQueueText }) {
  return (
    <>
      <p role="status" className="sr-only">
        {text.loading}
      </p>
      <Skeleton aria-hidden className="h-21 rounded-xl" />
      <Skeleton aria-hidden className="h-96 rounded-xl" />
    </>
  )
}

type EmptyQueueProps = { hasSeen: boolean; text: TodayQueueText }

/** Nobody has a token yet, or everyone was seen. */
function EmptyQueue({ hasSeen, text }: EmptyQueueProps) {
  return (
    <div className="rounded-xl bg-feather px-6 pt-6 text-center text-feather-foreground">
      <h2 className="type-heading">
        {hasSeen ? text.allSeen : text.noBookings}
      </h2>
      <p className="type-body">
        {hasSeen ? text.allSeenDetail : text.noBookingsDetail}
      </p>
      <TokenBird className="mx-auto mt-4 w-45" />
    </div>
  )
}

/** "Dr. Imran Khan, 6–9 pm" */
function formatSessionName(
  { doctorName, start, end }: QueueSession,
  language: Language
) {
  return `${doctorName}, ${formatTimeRange(start, end, language)}`
}

function getChangeError(error: Error, isUndo: boolean, text: TodayQueueText) {
  if (isConflict(error)) return isUndo ? text.undoTooLate : text.changed
  return isUndo ? text.undoFailed : text.saveFailed
}

/** The server understood the request, but this patient has changed in the meantime. */
function isConflict(error: Error) {
  return error instanceof ApiError && error.status === 409
}
