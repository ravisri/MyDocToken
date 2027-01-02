import { useRef, useState, type ReactNode } from "react"
import type { PaymentRejection } from "@shared/bookings"
import type { PaymentCheck } from "@shared/payment-checks"
import { Check, X } from "lucide-react"

import {
  getScreenshotUrl,
  usePaymentChecks,
  useReviewPayment,
  useUndoReview,
} from "@/api/payment-checks"
import { AppButton } from "@/components/app/AppButton"
import { MessageCard } from "@/components/app/MessageCard"
import { PaymentCheckCard } from "@/components/app/PaymentCheckCard"
import { PaymentCheckList } from "@/components/app/PaymentCheckList"
import { RejectReasons } from "@/components/app/RejectReasons"
import { StaffLayout } from "@/components/app/StaffLayout"
import { TokenBird } from "@/components/app/TokenBird"
import { UndoBanner } from "@/components/app/UndoBanner"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError } from "@/lib/api-client"
import { isFailed } from "@/lib/is-failed"
import { useStaffClinic } from "@/lib/staff-clinic"
import {
  paymentChecksText,
  type PaymentChecksText,
} from "@/pages/payment-checks-text"
import { useLanguageStore } from "@/stores/language-store"

const FIRST_REASON: PaymentRejection = "UTR_NOT_FOUND"

/** The last decision, while it can be undone. */
type Decision = { check: PaymentCheck; rejection: PaymentRejection | null }

/** R3. The reception compares each UPI payment with the bank app, and approves or rejects it. */
export function PaymentChecksPage() {
  const clinic = useStaffClinic()
  const language = useLanguageStore((state) => state.language)
  const text = paymentChecksText[language]
  const query = usePaymentChecks(clinic.id)
  const review = useReviewPayment(clinic.id)
  const undo = useUndoReview(clinic.id)
  const mainRef = useRef<HTMLElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [isRejecting, setIsRejecting] = useState(false)
  const [reason, setReason] = useState(FIRST_REASON)
  const [decision, setDecision] = useState<Decision | null>(null)

  const checks = query.data?.checks ?? []
  const [firstCheck] = checks
  // Remember it from the start. Otherwise, when a colleague answers this payment, the next one
  // would take its place under the finger that is about to press "Approve".
  if (selectedId === null && firstCheck) setSelectedId(firstCheck.id)

  const current =
    checks.find(({ id }) => id === selectedId) ??
    // Already out of the list, but the next one is not chosen yet.
    (review.isPending ? review.variables.check : undefined)
  const wasAnswered = selectedId !== null && !current
  // Nothing is left, so the next payment that arrives is not a replacement for this one.
  if (wasAnswered && query.data && !firstCheck) select(null)

  function select(id: string | null) {
    setSelectedId(id)
    setIsRejecting(false)
    setReason(FIRST_REASON)
    review.reset()
  }

  function chooseFromList(check: PaymentCheck) {
    select(check.id)
    // On phones the list is below the payment, so bring that back into view.
    const card = cardRef.current
    if (card && card.getBoundingClientRect().top < 0) {
      card.focus({ preventScroll: true })
      window.scrollTo({ top: 0 })
    }
  }

  /** The pressed button disappears, so keep the focus on the page. Also shows the message. */
  function goToTop() {
    mainRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }

  function decide(check: PaymentCheck, rejection: PaymentRejection | null) {
    undo.reset()
    review.mutate(
      { check, rejection },
      {
        onSuccess: () => {
          setDecision({ check, rejection })
          // Otherwise the list looks empty: the payment that was found is gone.
          setSearch("")
          select(checks.find(({ id }) => id !== check.id)?.id ?? null)
          goToTop()
        },
      }
    )
  }

  function undoDecision({ check }: Decision) {
    undo.mutate(check, {
      onSuccess: () => {
        setDecision(null)
        select(check.id)
        goToTop()
      },
      onError: (error) => {
        // Trying again helps only when the request did not arrive.
        if (isConflict(error)) setDecision(null)
      },
    })
  }

  const actions = current && (
    <Actions
      text={text}
      isRejecting={isRejecting}
      isSaving={review.isPending}
      // The list loads again after an error, and then shows if someone else was faster.
      hasFailed={review.isError && !isConflict(review.error)}
      onApprove={() => decide(current, null)}
      onAskWhy={() => setIsRejecting(true)}
      onReject={() => decide(current, reason)}
      onBack={() => {
        setIsRejecting(false)
        cardRef.current?.focus({ preventScroll: true })
      }}
    />
  )

  function renderContent(): ReactNode {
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
    if (!query.data) {
      return (
        <>
          <p role="status" className="sr-only">
            {text.loading}
          </p>
          <Skeleton aria-hidden className="h-120 rounded-xl" />
        </>
      )
    }
    if (checks.length === 0 && !current) return <AllChecked text={text} />

    return (
      // Two columns only when both have enough space beside the menu.
      <div className="grid gap-4 lg:gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] xl:items-start">
        <div className="order-2 xl:order-none">
          <PaymentCheckList
            checks={checks}
            serverNow={query.data.serverNow}
            selectedId={current?.id}
            search={search}
            isLocked={review.isPending}
            text={text}
            onSearchChange={setSearch}
            onSelect={chooseFromList}
          />
        </div>
        <section
          ref={cardRef}
          tabIndex={-1}
          aria-label={text.toCheck}
          className="min-w-0 outline-none"
        >
          {current && (
            <PaymentCheckCard
              key={current.id}
              check={current}
              screenshotUrl={getScreenshotUrl(clinic.id, current)}
              serverDate={query.data.serverDate}
              text={text}
              reasons={
                isRejecting && (
                  <RejectReasons
                    value={reason}
                    text={text}
                    onValueChange={setReason}
                  />
                )
              }
              actions={actions}
            />
          )}
          {wasAnswered && (
            <MessageCard
              title={text.alreadyChecked}
              detail={text.alreadyCheckedDetail}
            >
              <AppButton
                onClick={() => {
                  select(null)
                  cardRef.current?.focus({ preventScroll: true })
                }}
              >
                {text.showNext}
              </AppButton>
            </MessageCard>
          )}
        </section>
      </div>
    )
  }

  function getSubtitle() {
    if (!query.data) return ""
    if (query.isRefetchError || query.isPaused) return text.refreshFailed
    return checks.length > 0
      ? text.waitingCount(checks.length)
      : text.noneWaiting
  }

  return (
    <StaffLayout
      clinic={clinic}
      page="payments"
      counts={{ payments: checks.length }}
      title={text.title}
      // A space keeps the height of the line while loading.
      subtitle={getSubtitle() || "\u00a0"}
      actionBar={actions}
    >
      <main ref={mainRef} tabIndex={-1} className="outline-none">
        {/* Desktop: beside the title. */}
        <div className="not-empty:mb-4 lg:absolute lg:top-6 lg:right-8 lg:w-[min(30rem,40vw)]">
          <div role="status">
            {decision && (
              <UndoBanner
                key={decision.check.id}
                message={getMessage(decision, text)}
                undoLabel={text.undo}
                isUndoing={undo.isPending}
                onUndo={() => undoDecision(decision)}
                onEnd={() => {
                  setDecision(null)
                  undo.reset()
                }}
              />
            )}
          </div>
          <p
            role="alert"
            className="rounded-lg bg-destructive-soft px-4 py-3 type-label text-destructive-soft-foreground empty:hidden [div:not(:empty)+&]:mt-2"
          >
            {undo.isError && getUndoError(undo.error, text)}
          </p>
        </div>
        {renderContent()}
      </main>
    </StaffLayout>
  )
}

type ActionsProps = {
  text: PaymentChecksText
  isRejecting: boolean
  isSaving: boolean
  hasFailed: boolean
  onApprove: () => void
  onAskWhy: () => void
  onReject: () => void
  onBack: () => void
}

/** "Reject" first asks for the reason. */
function Actions({
  text,
  isRejecting,
  isSaving,
  hasFailed,
  onApprove,
  onAskWhy,
  onReject,
  onBack,
}: ActionsProps) {
  return (
    <div className="flex flex-col gap-3">
      <p role="alert" className="type-caption text-destructive empty:hidden">
        {hasFailed && text.saveFailed}
      </p>
      <div className="flex flex-wrap gap-3">
        {isRejecting ? (
          <>
            <AppButton
              variant="outline"
              disabled={isSaving}
              onClick={onBack}
              className="flex-1 border-input bg-card px-3"
            >
              {text.back}
            </AppButton>
            <AppButton
              disabled={isSaving}
              onClick={onReject}
              className="flex-2 bg-destructive px-3 text-destructive-foreground hover:bg-destructive/90"
            >
              {text.rejectPayment}
            </AppButton>
          </>
        ) : (
          <>
            <AppButton
              variant="outline"
              disabled={isSaving}
              onClick={onAskWhy}
              className="flex-1 border-destructive bg-card px-3 text-destructive hover:bg-destructive-soft hover:text-destructive-soft-foreground dark:border-destructive dark:bg-card dark:hover:bg-destructive-soft"
            >
              <X className="size-5" aria-hidden />
              {text.reject}
            </AppButton>
            <AppButton
              disabled={isSaving}
              onClick={onApprove}
              className="flex-2 bg-success px-3 text-success-foreground hover:bg-success/90"
            >
              <Check className="size-5" aria-hidden />
              {text.approve}
            </AppButton>
          </>
        )}
      </div>
    </div>
  )
}

function AllChecked({ text }: { text: PaymentChecksText }) {
  return (
    <div className="rounded-xl bg-feather px-6 pt-6 text-center text-feather-foreground">
      <h2 className="type-heading">{text.allChecked}</h2>
      <p className="type-body">{text.allCheckedDetail}</p>
      <TokenBird className="mx-auto mt-4 w-45" />
    </div>
  )
}

function getMessage({ check, rejection }: Decision, text: PaymentChecksText) {
  if (rejection === null) return text.approved(check.token)
  return check.isSecondTry
    ? text.rejectedAgain(check.token)
    : text.rejected(check.patientName)
}

function getUndoError(error: Error, text: PaymentChecksText) {
  if (!isConflict(error)) return text.undoFailed
  return error.code === "SEAT_FULL" ? text.undoSeatTaken : text.undoTooLate
}

/** The server understood the request, but this payment has changed in the meantime. */
function isConflict(error: Error | null): error is ApiError {
  return error instanceof ApiError && error.status === 409
}
