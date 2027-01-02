import { useEffect, useRef, useState, type ReactNode } from "react"
import type { CallAction, DoctorQueuePatient } from "@shared/doctor-queue"
import type { VisitResponse } from "@shared/visits"
import { cn } from "cn"
import { Check } from "lucide-react"
import { Link, useParams } from "react-router-dom"

import { useCallPatient, useDoctorQueue } from "@/api/doctor-queue"
import { useSaveVisit, useVisit } from "@/api/visits"
import { AppButton, appButtonSizes } from "@/components/app/AppButton"
import { MessageCard } from "@/components/app/MessageCard"
import { PastVisits } from "@/components/app/PastVisits"
import { StaffLayout } from "@/components/app/StaffLayout"
import { TokenTicket } from "@/components/app/TokenTicket"
import { UndoBanner } from "@/components/app/UndoBanner"
import { VisitActions } from "@/components/app/VisitActions"
import { VisitForm } from "@/components/app/VisitForm"
import { VisitSaved } from "@/components/app/VisitSaved"
import { VisitSummary } from "@/components/app/VisitSummary"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError } from "@/lib/api-client"
import { formatProblems } from "@/lib/format-problems"
import { formatClock } from "@/lib/format-session"
import { formatToken } from "@/lib/format-token"
import { getQueueName } from "@/lib/get-queue-name"
import { isFailed } from "@/lib/is-failed"
import {
  DOCTOR_QUEUE_PATH,
  toSessionPage,
  useStaffClinic,
} from "@/lib/staff-clinic"
import { useUnsavedWarning } from "@/lib/use-unsaved-warning"
import {
  getVisitErrors,
  toRecord,
  toTypedVisit,
  type TypedVisit,
} from "@/lib/visit-errors"
import { doctorQueueText } from "@/pages/doctor-queue-text"
import {
  visitRecordText,
  type VisitRecordText,
} from "@/pages/visit-record-text"
import { useLanguageStore } from "@/stores/language-store"

/** The visit is complete. */
type Finished = {
  callId: string
  detail: string
  canUndo: boolean
}

/** D2. The doctor writes what they found, then calls the next patient. */
export function VisitRecordPage() {
  const { bookingId = "" } = useParams()
  // Another patient starts with an empty form.
  return <VisitRecord key={bookingId} bookingId={bookingId} />
}

function VisitRecord({ bookingId }: { bookingId: string }) {
  const text = visitRecordText[useLanguageStore((state) => state.language)]
  const clinic = useStaffClinic()
  const query = useVisit(clinic.id, bookingId)
  const visit = query.data
  const error = query.error instanceof ApiError ? query.error : null

  if (visit && error?.status !== 403 && error?.status !== 404) {
    return <VisitEditor visit={visit} text={text} />
  }

  function renderContent(): ReactNode {
    const isNotYours = error?.status === 403
    // 422: the address has no real booking ID.
    if (isNotYours || error?.status === 404 || error?.status === 422) {
      return (
        <MessageCard
          title={isNotYours ? text.notYours : text.notFound}
          detail={isNotYours ? text.notYoursDetail : text.notFoundDetail}
        >
          <Link
            to={DOCTOR_QUEUE_PATH}
            className={cn(buttonVariants(), appButtonSizes.default)}
          >
            {text.seeQueue}
          </Link>
        </MessageCard>
      )
    }
    if (error?.code === "DOCTOR_NOT_LINKED") {
      return <NotLinked />
    }
    if (isFailed(query)) {
      return (
        <MessageCard title={text.loadFailed} detail={text.checkInternet}>
          <AppButton onClick={() => void query.refetch()}>
            {text.tryAgain}
          </AppButton>
        </MessageCard>
      )
    }
    return <LoadingVisit text={text} />
  }

  return (
    <VisitLayout queuePath={DOCTOR_QUEUE_PATH} text={text}>
      <main>{renderContent()}</main>
    </VisitLayout>
  )
}

type VisitEditorProps = { visit: VisitResponse; text: VisitRecordText }

function VisitEditor({ visit, text }: VisitEditorProps) {
  const clinic = useStaffClinic()
  const language = useLanguageStore((state) => state.language)
  const queueText = doctorQueueText[language]
  const { patient, sessionId, pastVisits, serverDate } = visit
  const { bookingId } = patient

  const save = useSaveVisit(clinic.id, bookingId)
  const call = useCallPatient(clinic.id)
  const queue = useDoctorQueue(clinic.id, sessionId, { enabled: visit.canEdit })

  // Filled in once. A later answer of the server never replaces what the doctor types.
  const [typed, setTyped] = useState(() => toTypedVisit(visit.record))
  const [savedTyped, setSavedTyped] = useState(typed)
  /** Time of the last save on this page. */
  const [savedAt, setSavedAt] = useState<string | null>(null)
  /** Errors show after the first try, and then while typing. */
  const [wasTried, setWasTried] = useState(false)
  const [finished, setFinished] = useState<Finished | null>(null)
  const [focusTarget, setFocusTarget] = useState<"saved" | "form" | null>(null)

  const formRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  const savedRef = useRef<HTMLElement>(null)
  const pressedRef = useRef<Element>(null)

  const isUnsaved = !isSame(typed, savedTyped)
  const isLocked = save.isPending || call.isPending
  // Text that could not be saved stays on the page, so the doctor can copy it.
  const isForm = visit.canEdit || isUnsaved
  const errors = wasTried ? getVisitErrors(typed, text) : {}
  useUnsavedWarning(isUnsaved && finished === null, text.leaveUnsaved)

  // The pressed button is gone.
  useEffect(() => {
    if (focusTarget === "saved") savedRef.current?.focus()
    if (focusTarget === "form") mainRef.current?.focus()
  }, [focusTarget])

  // Buttons are disabled while saving, and lose the focus then.
  useEffect(() => {
    if (isLocked) return
    const pressed = pressedRef.current
    pressedRef.current = null
    if (
      document.activeElement === document.body &&
      pressed instanceof HTMLElement
    ) {
      pressed.focus({ preventScroll: true })
    }
  }, [isLocked])

  // Until the queue is here, the visit itself tells if it is still open.
  const isOpen = queue.data
    ? queue.data.current?.bookingId === bookingId
    : visit.queueStatus === "WITH_DOCTOR"
  const next = queue.data?.waiting[0]

  function changeTyped(value: TypedVisit) {
    setTyped(value)
    if (!save.isPending) save.reset()
    if (!call.isPending) call.reset()
  }

  function saveRecord(onSaved?: () => void) {
    if (isLocked) return
    call.reset()
    setSavedAt(null)
    const problems = getVisitErrors(typed, text)
    setWasTried(true)
    if (Object.keys(problems).length > 0) {
      const name = problems.weight
        ? "weight"
        : problems.bp
          ? getWrongBpField(typed)
          : "notes"
      formRef.current?.querySelector<HTMLElement>(`[name="${name}"]`)?.focus()
      return
    }
    pressedRef.current = document.activeElement
    save.mutate(toRecord(typed), {
      onSuccess: (saved) => {
        setSavedTyped(typed)
        setSavedAt(saved.savedAt)
        setWasTried(false)
        onSaved?.()
      },
    })
  }

  function finishVisit(called: DoctorQueuePatient | undefined) {
    const action: CallAction = called ? "next" : "complete"
    call.mutate(
      {
        sessionId,
        action,
        currentId: bookingId,
        callId: called?.bookingId ?? null,
      },
      {
        onSuccess: (done) => {
          if (!done) return
          setFinished({
            callId: done.id,
            detail: [
              text.completed(formatToken(patient.token)),
              called &&
                text.called(
                  formatToken(called.token),
                  getQueueName(called, queueText)
                ),
            ]
              .filter(Boolean)
              .join(" "),
            canUndo: true,
          })
          setFocusTarget("saved")
        },
      }
    )
  }

  function undoFinish(callId: string) {
    if (call.isPending) return
    call.mutate(
      { sessionId, action: "undo", id: callId },
      {
        onSuccess: () => {
          setFinished(null)
          setSavedAt(null)
          setFocusTarget("form")
        },
        // Trying again helps only when the request did not arrive.
        onError: (error) => {
          if (isConflict(error)) endUndo()
        },
      }
    )
  }

  function endUndo() {
    // The button is about to disappear.
    if (document.activeElement?.closest('[role="status"]')) {
      savedRef.current?.focus({ preventScroll: true })
    }
    setFinished((current) => current && { ...current, canUndo: false })
  }

  const isToday = visit.date === serverDate
  const queuePath = toSessionPage(
    DOCTOR_QUEUE_PATH,
    isToday ? sessionId : undefined
  )

  function renderActions() {
    return (
      <VisitActions
        nextToken={isOpen ? (next?.token ?? null) : undefined}
        isQueueKnown={queue.data !== undefined}
        isLocked={isLocked}
        text={text}
        onSave={() => saveRecord()}
        onSaveAndFinish={() => saveRecord(() => finishVisit(next))}
      />
    )
  }

  function renderMessages() {
    const problem = getProblem()
    return (
      <>
        {/* On desktop the design keeps the gap of this line, also when it is empty. */}
        <div role="status" className="empty:hidden lg:empty:block">
          {savedAt !== null && !isUnsaved && !problem && !isLocked && (
            <p className="flex items-center gap-2 rounded-lg bg-success-soft px-4 py-3 type-label text-success-soft-foreground">
              <Check className="size-5 shrink-0" aria-hidden />
              {text.savedAt(formatClock(savedAt, language))}
            </p>
          )}
        </div>
        <ProblemMessage>
          {problem ?? (isOpen && isFailed(queue) ? text.queueFailed : null)}
        </ProblemMessage>
      </>
    )
  }

  /** On the page twice, like the buttons: in the bar on phones, and on desktop. */
  function renderUndo({ callId, canUndo }: Finished) {
    return (
      <>
        <div role="status" className="empty:hidden">
          {canUndo && (
            <UndoBanner
              key={callId}
              message={text.byMistake}
              undoLabel={text.undo}
              isUndoing={call.isPending}
              onUndo={() => undoFinish(callId)}
              onEnd={endUndo}
            />
          )}
        </div>
        <ProblemMessage>{getProblem()}</ProblemMessage>
      </>
    )
  }

  function getProblem(): string | null {
    if (save.isError) {
      return isConflict(save.error) ? text.cannotSave : text.saveFailed
    }
    if (call.isError) {
      const isUndo = call.variables.action === "undo"
      if (isConflict(call.error)) {
        return isUndo ? text.undoTooLate : text.queueChanged
      }
      return isUndo ? text.undoFailed : text.callFailed
    }
    return null
  }

  if (finished) {
    return (
      <VisitLayout
        queuePath={queuePath}
        text={text}
        actionBar={
          (finished.canUndo || call.isError) && (
            <div className="flex flex-col gap-2">{renderUndo(finished)}</div>
          )
        }
      >
        <main className="flex max-w-[560px] flex-col gap-4">
          <VisitSaved
            ref={savedRef}
            detail={finished.detail}
            queuePath={queuePath}
            text={text}
          />
          <div className="hidden flex-col gap-4 lg:flex">
            {renderUndo(finished)}
          </div>
        </main>
      </VisitLayout>
    )
  }

  return (
    <VisitLayout
      queuePath={queuePath}
      text={text}
      actionBar={
        isForm && (
          <div className="flex flex-col gap-2">
            {renderMessages()}
            {renderActions()}
          </div>
        )
      }
    >
      {/* One column has the order of the phone design. There the box of the second column
          disappears, and "order" puts the form between its two cards. */}
      <main
        ref={mainRef}
        tabIndex={-1}
        className="flex flex-col gap-4 outline-none min-[1085px]:flex-row min-[1085px]:items-start min-[1085px]:gap-6"
      >
        <div className="contents min-[1085px]:order-2 min-[1085px]:flex min-[1085px]:min-w-0 min-[1085px]:flex-[2_1_300px] min-[1085px]:flex-col min-[1085px]:gap-6">
          <PatientTicket visit={visit} text={text} />
          <PastVisits
            visits={pastVisits}
            isKnown={patient.name !== null}
            serverDate={serverDate}
            text={text}
            className="order-3 min-[1085px]:order-none"
          />
        </div>
        {isForm ? (
          <VisitForm
            ref={formRef}
            typed={typed}
            errors={errors}
            pastVisits={pastVisits}
            serverDate={serverDate}
            isLocked={isLocked}
            text={text}
            className={formClass}
            onChange={changeTyped}
          >
            <div className="hidden flex-col gap-4 lg:flex">
              {renderMessages()}
              {renderActions()}
            </div>
          </VisitForm>
        ) : (
          <VisitSummary visit={visit} text={text} className={formClass} />
        )}
      </main>
    </VisitLayout>
  )
}

const formClass = "order-2 min-[1085px]:order-1 min-[1085px]:flex-[3_1_440px]"

/** The token, who it is, and why they came. */
function PatientTicket({ visit, text }: VisitEditorProps) {
  const language = useLanguageStore((state) => state.language)
  const queueText = doctorQueueText[language]
  const { patient, queueStatus } = visit
  const label =
    queueStatus === "WITH_DOCTOR"
      ? text.withYou
      : queueStatus === "DONE"
        ? text.seen
        : text.token
  const detail = [
    patient.age !== null && queueText.age(patient.age),
    formatProblems(patient.problems, language),
  ]
    .filter(Boolean)
    .join(". ")

  return (
    <div className="order-1 min-[1085px]:order-none">
      <TokenTicket
        title={text.patient}
        label={label}
        token={patient.token}
        hasBorder
      >
        <h2 className="type-heading wrap-anywhere">
          {getQueueName(patient, queueText)}
        </h2>
        {detail && (
          <p className="type-caption text-muted-foreground">{detail}</p>
        )}
        {patient.note && (
          <p className="mt-1 type-caption wrap-anywhere">
            {text.patientNote(patient.note)}
          </p>
        )}
      </TokenTicket>
    </div>
  )
}

type VisitLayoutProps = {
  queuePath: string
  text: VisitRecordText
  actionBar?: ReactNode
  children: ReactNode
}

function VisitLayout({
  queuePath,
  text,
  actionBar,
  children,
}: VisitLayoutProps) {
  return (
    <StaffLayout
      clinic={useStaffClinic()}
      page="doctorQueue"
      back={{ to: queuePath, label: text.back, desktopLabel: text.queue }}
      title={text.title}
      actionBar={actionBar}
    >
      {children}
    </StaffLayout>
  )
}

function ProblemMessage({ children }: { children: string | null }) {
  return (
    <p
      role="alert"
      className="rounded-lg bg-destructive-soft px-4 py-3 type-label text-destructive-soft-foreground empty:hidden"
    >
      {children}
    </p>
  )
}

function NotLinked() {
  const text = doctorQueueText[useLanguageStore((state) => state.language)]
  return <MessageCard title={text.notLinked} detail={text.notLinkedDetail} />
}

function LoadingVisit({ text }: { text: VisitRecordText }) {
  return (
    <div className="flex flex-col gap-4">
      <p role="status" className="sr-only">
        {text.loading}
      </p>
      <Skeleton aria-hidden className="h-24 rounded-xl" />
      <Skeleton aria-hidden className="h-96 rounded-xl" />
      <Skeleton aria-hidden className="h-48 rounded-xl" />
    </div>
  )
}

function isSame(a: TypedVisit, b: TypedVisit) {
  return (Object.keys(a) as (keyof TypedVisit)[]).every(
    (key) => a[key] === b[key]
  )
}

function getWrongBpField({ bpUpper, bpLower }: TypedVisit) {
  return bpUpper !== "" && bpLower === "" ? "bpLower" : "bpUpper"
}

/** The server understood the request, but the queue or the day has changed. */
function isConflict(error: Error) {
  return error instanceof ApiError && error.status === 409
}
