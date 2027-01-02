import { useEffect, useRef, useState, type ReactNode } from "react"
import type {
  CallAction,
  CallRequest,
  DoctorQueueResponse,
} from "@shared/doctor-queue"
import { cn } from "cn"
import { useSearchParams } from "react-router-dom"

import { useCallPatient, useDoctorQueue } from "@/api/doctor-queue"
import { AppButton } from "@/components/app/AppButton"
import { AppSelect } from "@/components/app/AppSelect"
import { CallActions } from "@/components/app/CallActions"
import { CurrentPatientCard } from "@/components/app/CurrentPatientCard"
import { MessageCard } from "@/components/app/MessageCard"
import { StaffLayout } from "@/components/app/StaffLayout"
import { TokenBird } from "@/components/app/TokenBird"
import { UndoBanner } from "@/components/app/UndoBanner"
import {
  NotArrivedCard,
  SkippedCard,
  WaitingCard,
} from "@/components/app/WaitingCard"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError } from "@/lib/api-client"
import { formatClock, formatTimeRange } from "@/lib/format-session"
import { formatToken } from "@/lib/format-token"
import { isFailed } from "@/lib/is-failed"
import { useStaffClinic } from "@/lib/staff-clinic"
import {
  doctorQueueText,
  type DoctorQueueText,
} from "@/pages/doctor-queue-text"
import { useLanguageStore } from "@/stores/language-store"

/** The last call, while it can be undone. */
type LastCall = { id: string; message: string }

/** In the bar on phones an error takes space from the page, so it goes away by itself. */
const ERROR_MS = 10_000

/** D1. The doctor calls patients one after another, and sees who waits. */
export function DoctorQueuePage() {
  const clinic = useStaffClinic()
  const language = useLanguageStore((state) => state.language)
  const text = doctorQueueText[language]
  const [searchParams, setSearchParams] = useSearchParams()
  const change = useCallPatient(clinic.id)
  const mainRef = useRef<HTMLElement>(null)
  const currentRef = useRef<HTMLElement>(null)

  // The session that the server chose first. Doctors often finish late, so the page must not
  // jump to the next session when the time of this one is over.
  const [firstSessionId, setFirstSessionId] = useState<string | null>(null)
  const sessionId = searchParams.get("session") ?? firstSessionId
  const query = useDoctorQueue(clinic.id, sessionId)
  const queue = query.data
  if (firstSessionId === null && queue?.sessionId) {
    setFirstSessionId(queue.sessionId)
  }

  const [isAsking, setIsAsking] = useState(false)
  const [lastCall, setLastCall] = useState<LastCall | null>(null)
  /** Changes with every call, so the focus moves each time. */
  const [callCount, setCallCount] = useState(0)

  // The pressed button may be gone. The card also tells screen readers who is called, and on
  // phones it can be out of sight.
  useEffect(() => {
    if (callCount > 0) currentRef.current?.focus()
  }, [callCount])

  const { error: changeError, reset: resetChange } = change
  useEffect(() => {
    if (!changeError) return
    const timeout = setTimeout(resetChange, ERROR_MS)
    return () => clearTimeout(timeout)
  }, [changeError, resetChange])

  const session = queue?.sessions.find(({ id }) => id === queue.sessionId)
  // While another session loads, the old answer is still here.
  const isSwitching = sessionId !== null && queue?.sessionId !== sessionId
  const error = query.error instanceof ApiError ? query.error : null
  // An old link, or the page stayed open until the next day.
  const isNotToday = error?.status === 404
  const isNotLinked = error?.code === "DOCTOR_NOT_LINKED"
  const openQueue =
    queue && session && !isSwitching && !isNotToday && !isNotLinked
      ? queue
      : null

  function callPatient(action: CallAction, request: CallRequest) {
    if (!openQueue?.sessionId || change.isPending) return
    const { current } = openQueue
    setLastCall(null)
    change.mutate(
      { sessionId: openQueue.sessionId, action, ...request },
      {
        onSuccess: (call) => {
          if (!call) return
          setLastCall({
            id: call.id,
            message: getMessage(
              action,
              current?.token ?? null,
              call.token,
              text
            ),
          })
          setIsAsking(false)
          setCallCount((count) => count + 1)
        },
        onError: (callError) => {
          // The doctor chose from an old list. Show who is there now.
          if (!isConflict(callError)) return
          setIsAsking(false)
          setCallCount((count) => count + 1)
        },
      }
    )
  }

  function undoCall({ id }: LastCall) {
    if (!openQueue?.sessionId || change.isPending) return
    change.mutate(
      { sessionId: openQueue.sessionId, action: "undo", id },
      {
        onSuccess: () => {
          setLastCall(null)
          setCallCount((count) => count + 1)
        },
        onError: (undoError) => {
          // Trying again helps only when the request did not arrive.
          if (isConflict(undoError)) setLastCall(null)
        },
      }
    )
  }

  function endUndo() {
    // The button is about to disappear.
    if (document.activeElement?.closest('[role="status"]')) {
      currentRef.current?.focus({ preventScroll: true })
    }
    setLastCall(null)
  }

  function changeAsking(next: boolean) {
    change.reset()
    setLastCall(null)
    setIsAsking(next)
  }

  function chooseSession(id: string | null) {
    setFirstSessionId(null)
    changeAsking(false)
    setSearchParams(id ? { session: id } : {}, { replace: true })
  }

  function renderContent(): ReactNode {
    if (isNotLinked) {
      return (
        <MessageCard title={text.notLinked} detail={text.notLinkedDetail} />
      )
    }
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
            options={queue.sessions.map(({ id, type, start, end }) => ({
              value: id,
              label: `${text.dayPart[type]}${formatTimeRange(start, end, language)}`,
            }))}
            onValueChange={chooseSession}
            className="w-full lg:w-fit"
          />
        )}
        {isSwitching ? (
          <LoadingQueue text={text} />
        ) : (
          <div className="flex flex-col gap-4 min-[1085px]:flex-row min-[1085px]:items-start min-[1085px]:gap-6">
            <div className="flex min-w-0 flex-col gap-4 min-[1085px]:flex-[3_1_440px]">
              <section
                ref={currentRef}
                tabIndex={-1}
                aria-label={queue.current ? text.withYou : text.nobodyWithYou}
                className="rounded-xl outline-none"
              >
                {queue.current ? (
                  <CurrentPatientCard
                    patient={queue.current}
                    serverNow={queue.serverNow}
                    text={text}
                  />
                ) : (
                  <NobodyInside queue={queue} text={text} />
                )}
              </section>
              <div className="hidden flex-col gap-4 lg:flex">
                {renderActions(queue)}
                {renderMessages()}
              </div>
            </div>
            <div
              // On phones the list of the emergency needs the space.
              className={cn(
                "min-w-0 flex-col gap-4 min-[1085px]:flex-[2_1_300px] lg:flex",
                isAsking ? "hidden" : "flex"
              )}
            >
              <WaitingCard patients={queue.waiting} text={text} />
              <SkippedCard patients={queue.skipped} text={text} />
              <NotArrivedCard tokens={queue.notArrivedTokens} text={text} />
            </div>
          </div>
        )}
      </>
    )
  }

  function renderActions({ current, waiting }: DoctorQueueResponse) {
    return (
      <CallActions
        queue={{ current, waiting }}
        isAsking={isAsking}
        isLocked={change.isPending}
        text={text}
        onAskingChange={changeAsking}
        onCall={callPatient}
      />
    )
  }

  function renderMessages() {
    return (
      <>
        <div role="status" className="empty:hidden">
          {lastCall && (
            <UndoBanner
              key={lastCall.id}
              message={lastCall.message}
              undoLabel={text.undo}
              isUndoing={change.isPending}
              onUndo={() => undoCall(lastCall)}
              onEnd={endUndo}
            />
          )}
        </div>
        <p
          role="alert"
          className="rounded-lg bg-destructive-soft px-4 py-3 type-label text-destructive-soft-foreground empty:hidden"
        >
          {change.isError &&
            getChangeError(
              change.error,
              change.variables.action === "undo",
              text
            )}
        </p>
      </>
    )
  }

  function renderSubtitle(): ReactNode {
    // A space keeps the height of the line while loading.
    if (!openQueue || !session) return "\u00a0"
    if (query.isRefetchError || query.isPaused) return text.refreshFailed
    return (
      <>
        {text.dayPart[session.type]}
        {formatTimeRange(session.start, session.end, language)}.{" "}
        {text.seen(openQueue.seen)}
        <span className="hidden lg:inline">
          . {text.updated(formatClock(openQueue.serverNow, language))}
        </span>
      </>
    )
  }

  return (
    <StaffLayout
      clinic={clinic}
      page="doctorQueue"
      title={text.title}
      subtitle={renderSubtitle()}
      actionBar={
        openQueue && (
          <div className="flex flex-col gap-2">
            {renderMessages()}
            {renderActions(openQueue)}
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

type PartProps = { queue: DoctorQueueResponse; text: DoctorQueueText }

/** In place of the patient: someone waits outside, or nobody does. */
function NobodyInside({
  queue: { waiting, notArrivedTokens },
  text,
}: PartProps) {
  const isWaiting = waiting.length > 0
  const nobodyDetail =
    notArrivedTokens.length > 0
      ? text.notArrivedYet(notArrivedTokens.length)
      : text.noMoreTokens

  return (
    <div className="rounded-xl bg-feather px-6 pt-6 text-center text-feather-foreground">
      <h2 className="type-heading">
        {isWaiting ? text.nobodyWithYou : text.nobodyWaiting}
      </h2>
      <p className="type-body">{isWaiting ? text.tapNext : nobodyDetail}</p>
      <TokenBird className="mx-auto mt-4 w-40" />
    </div>
  )
}

function LoadingQueue({ text }: { text: DoctorQueueText }) {
  return (
    <>
      <p role="status" className="sr-only">
        {text.loading}
      </p>
      <Skeleton aria-hidden className="h-72 rounded-xl" />
      <Skeleton aria-hidden className="h-48 rounded-xl" />
    </>
  )
}

/** "Token 12 is complete. Token 13 is called." */
function getMessage(
  action: CallAction,
  leftToken: number | null,
  calledToken: number | null,
  text: DoctorQueueText
): string {
  const left = leftToken === null ? null : formatToken(leftToken)
  const called = calledToken === null ? null : formatToken(calledToken)
  if (action === "emergency") return called ? text.calledFirst(called) : ""
  return [
    left && (action === "skip" ? text.wasSkipped(left) : text.completed(left)),
    called && text.called(called),
  ]
    .filter(Boolean)
    .join(" ")
}

function getChangeError(error: Error, isUndo: boolean, text: DoctorQueueText) {
  if (isConflict(error)) return isUndo ? text.undoTooLate : text.changed
  return isUndo ? text.undoFailed : text.saveFailed
}

/** The server understood the request, but the queue has changed in the meantime. */
function isConflict(error: Error) {
  return error instanceof ApiError && error.status === 409
}
