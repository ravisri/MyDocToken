import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  blockReasons,
  sentBackReasons,
  type ClinicReviewResponse,
} from "@shared/clinic-review"
import { cn } from "cn"
import { ExternalLink, MapPin, Phone, RotateCcw } from "lucide-react"
import { useParams } from "react-router-dom"

import {
  getCertificateUrl,
  useAdminClinic,
  useAdminClinics,
  useCheckAgain,
  useDecideClinic,
  useUndoDecision,
  type ClinicDecision,
} from "@/api/admin-clinics"
import { AppButton, appButtonSizes } from "@/components/app/AppButton"
import { CertificateView } from "@/components/app/CertificateView"
import { ClinicStatusChip } from "@/components/app/ClinicStatusChip"
import { ClinicTimings } from "@/components/app/ClinicTimings"
import { DetailRows } from "@/components/app/DetailRows"
import { DirectionsLink } from "@/components/app/DirectionsLink"
import { MessageCard } from "@/components/app/MessageCard"
import { ReviewDecision } from "@/components/app/ReviewDecision"
import { ReviewReasons } from "@/components/app/ReviewReasons"
import { ReviewResult, UndoDecision } from "@/components/app/ReviewResult"
import { ReviewSection } from "@/components/app/ReviewSection"
import { specializations } from "@/components/app/specializations"
import { StaffLayout } from "@/components/app/StaffLayout"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ADMIN_CLINICS_PATH } from "@/lib/admin"
import { ApiError } from "@/lib/api-client"
import { formatFee } from "@/lib/booking-rows"
import { formatStatusDate } from "@/lib/clinic-details"
import { getCouncilUrl } from "@/lib/council-link"
import { isFailed } from "@/lib/is-failed"
import { formatPhone } from "@/lib/phone"
import { adminClinicsText } from "@/pages/admin-clinics-text"
import {
  clinicReviewText,
  type ClinicReviewText,
} from "@/pages/clinic-review-text"
import { completeProfileText } from "@/pages/complete-profile-text"
import { useLanguageStore } from "@/stores/language-store"

/** A3. Our super admin checks what an owner sent, and verifies, sends back or blocks the clinic. */
export function ClinicReviewPage() {
  const { clinicId = "" } = useParams()
  const text = clinicReviewText[useLanguageStore((state) => state.language)]
  const query = useAdminClinic(clinicId)

  if (isFailed(query)) {
    return (
      <PageFrame title={text.heading} text={text}>
        <MessageCard title={text.loadFailed} detail={text.checkInternet}>
          <AppButton onClick={() => void query.refetch()}>
            {text.tryAgain}
          </AppButton>
        </MessageCard>
      </PageFrame>
    )
  }
  if (query.data === undefined) {
    return (
      <PageFrame title={text.heading} text={text}>
        <p role="status" className="sr-only">
          {text.loading}
        </p>
        <Skeleton aria-hidden className="h-160 rounded-xl" />
      </PageFrame>
    )
  }
  if (query.data === null) {
    return (
      <PageFrame title={text.heading} text={text}>
        <MessageCard title={text.notFound} detail={text.notFoundDetail} />
      </PageFrame>
    )
  }
  return (
    <ClinicReview
      key={clinicId}
      clinicId={clinicId}
      clinic={query.data}
      isOutdated={query.isRefetchError || query.isPaused}
      text={text}
    />
  )
}

type CheckName = "doctor" | "clinic" | "payment"

type ClinicReviewProps = {
  clinicId: string
  clinic: ClinicReviewResponse
  /** The last refresh failed. */
  isOutdated: boolean
  text: ClinicReviewText
}

function ClinicReview({
  clinicId,
  clinic,
  isOutdated,
  text,
}: ClinicReviewProps) {
  const language = useLanguageStore((state) => state.language)
  const decide = useDecideClinic(clinicId)
  const undo = useUndoDecision(clinicId)
  const checkAgain = useCheckAgain(clinicId)
  const panelRef = useRef<HTMLElement>(null)

  const [checksDone, setChecksDone] = useState<CheckName[]>([])
  const [needsChecks, setNeedsChecks] = useState(false)
  /** The reasons that are open. */
  const [asks, setAsks] = useState<"sendBack" | "block" | null>(null)
  /** What was decided on this page, just now. */
  const [decided, setDecided] = useState<ClinicDecision | null>(null)
  const [canUndo, setCanUndo] = useState(false)

  const isBusy = decide.isPending || undo.isPending || checkAgain.isPending
  const { status, sentAt } = clinic

  // The owner sent a new version, or another admin decided. Earlier checks say nothing about it.
  const [seenSentAt, setSeenSentAt] = useState(sentAt)
  const [hasChanged, setHasChanged] = useState(false)
  if (!isBusy && !decided && sentAt !== seenSentAt) {
    setSeenSentAt(sentAt)
    setHasChanged(seenSentAt !== null)
    setChecksDone([])
    setNeedsChecks(false)
    setAsks(null)
  }

  // The pressed button disappears, so the focus goes to what took its place.
  const panel = decided ? "result" : (asks ?? "checks")
  const [firstPanel] = useState(panel)
  const shownPanel = useRef(firstPanel)
  useEffect(() => {
    if (shownPanel.current === panel) return
    shownPanel.current = panel
    panelRef.current?.focus({ preventScroll: true })
    // On phones the panel takes the place of the cards.
    if (!window.matchMedia("(min-width: 64rem)").matches) {
      window.scrollTo({ top: 0 })
    }
  }, [panel])

  // The notice is above the cards, and the admin may have scrolled past it.
  useEffect(() => {
    if (hasChanged) window.scrollTo({ top: 0 })
  }, [hasChanged])

  const isToCheck = status === "TO_CHECK" && !decided
  const checkNames: CheckName[] =
    clinic.paymentMode === "UPI"
      ? ["doctor", "clinic", "payment"]
      : ["doctor", "clinic"]

  function getCheck(name: CheckName, label: string) {
    if (!isToCheck || !checkNames.includes(name)) return undefined
    return {
      label,
      isDone: checksDone.includes(name),
      onDoneChange: (isDone: boolean) => {
        setNeedsChecks(false)
        setHasChanged(false)
        setChecksDone((done) =>
          isDone ? [...done, name] : done.filter((item) => item !== name)
        )
      },
    }
  }

  function saveDecision(decision: ClinicDecision) {
    if (isBusy || sentAt === null) return
    setHasChanged(false)
    undo.reset()
    decide.mutate(
      { decision, sentAt },
      {
        onSuccess: () => {
          setDecided(decision)
          setCanUndo(true)
          setAsks(null)
        },
      }
    )
  }

  function verify() {
    if (checksDone.length < checkNames.length) setNeedsChecks(true)
    else saveDecision({ kind: "verify" })
  }

  function askWhy(kind: "sendBack" | "block") {
    if (isBusy) return
    decide.reset()
    setNeedsChecks(false)
    setAsks(kind)
  }

  function undoDecision() {
    undo.mutate(undefined, {
      onSuccess: () => {
        setDecided(null)
        decide.reset()
      },
      // Trying again helps only when the request did not arrive.
      onError: (error) => setCanUndo(!isConflict(error)),
    })
  }

  const saveError = decide.error
    ? getSaveError(decide.error, text)
    : needsChecks
      ? text.checksFirst(checkNames.length)
      : undefined

  const decision = isToCheck && !asks && (
    <ReviewDecision
      checksDone={checksDone.length}
      checkCount={checkNames.length}
      error={saveError}
      isSaving={decide.isPending}
      text={text}
      onVerify={verify}
      onSendBack={() => askWhy("sendBack")}
      onBlock={() => askWhy("block")}
    />
  )

  function renderPanel(): ReactNode {
    if (decided) {
      return (
        <ReviewResult
          {...describeDecision(decided, clinic.name, text)}
          error={
            undo.error
              ? isConflict(undo.error)
                ? text.undoTooLate
                : text.undoFailed
              : undefined
          }
          text={text}
        >
          {canUndo && (
            <UndoDecision
              isUndoing={undo.isPending}
              text={text}
              onUndo={undoDecision}
              onEnd={() => setCanUndo(false)}
            />
          )}
        </ReviewResult>
      )
    }
    if (isToCheck && asks === "sendBack") {
      return (
        <ReviewReasons
          key="sendBack"
          kind="sendBack"
          reasons={sentBackReasons
            .filter(
              (reason) =>
                reason !== "UPI_NAME_DIFFERENT" || clinic.paymentMode === "UPI"
            )
            .map((value) => ({ value, label: text.sentBackReasons[value] }))}
          error={saveError}
          isSaving={decide.isPending}
          text={text}
          onBack={() => setAsks(null)}
          onConfirm={(reason) => saveDecision({ kind: "sendBack", reason })}
        />
      )
    }
    if (isToCheck && asks === "block") {
      return (
        <ReviewReasons
          key="block"
          kind="block"
          reasons={blockReasons.map((value) => ({
            value,
            label: text.blockReasons[value],
          }))}
          error={saveError}
          isSaving={decide.isPending}
          text={text}
          onBack={() => setAsks(null)}
          onConfirm={(reason) => saveDecision({ kind: "block", reason })}
        />
      )
    }
    if (status === "DRAFT" && clinic.sentBackReason) {
      return (
        <ReviewResult
          kind="sendBack"
          title={text.sentBack}
          detail={`${text.sentBackReasons[clinic.sentBackReason]}. ${text.sentBackBefore}`}
          text={text}
        />
      )
    }
    if (status === "BLOCKED" && clinic.blockedReason) {
      return (
        <ReviewResult
          kind="block"
          title={text.blocked}
          detail={text.ownerSees(text.blockReasons[clinic.blockedReason])}
          error={checkAgain.isError ? text.saveFailed : undefined}
          text={text}
        >
          <div>
            <AppButton
              variant="outline"
              aria-disabled={checkAgain.isPending}
              onClick={() => {
                if (!isBusy) checkAgain.mutate()
              }}
              className="w-full border-input bg-card"
            >
              <RotateCcw className="size-5" aria-hidden />
              {checkAgain.isPending ? text.saving : text.checkAgain}
            </AppButton>
            <p className="mt-2 type-caption text-muted-foreground">
              {text.checkAgainDetail}
            </p>
          </div>
        </ReviewResult>
      )
    }
    return null
  }

  const panelContent = renderPanel()
  const hasPanel = panelContent !== null || Boolean(decision)

  return (
    <PageFrame
      title={clinic.name}
      status={
        <ClinicStatusChip
          status={status}
          label={adminClinicsText[language].statuses[status]}
        />
      }
      subtitle={
        isOutdated
          ? text.refreshFailed
          : formatStatusDate(
              clinic,
              clinic.serverDate,
              adminClinicsText[language],
              language
            )
      }
      actionBar={decision}
      text={text}
    >
      <div
        role="alert"
        className="mb-4 rounded-lg bg-warning-soft px-4 py-3 type-label text-warning-soft-foreground empty:hidden"
      >
        {hasChanged && text.changed}
      </div>
      <div
        className={cn(
          "grid items-start gap-4 lg:gap-6",
          hasPanel &&
            "lg:grid-cols-[minmax(0,1fr)_18rem] xl:grid-cols-[minmax(0,1fr)_20rem]"
        )}
      >
        <div
          className={cn(
            "flex min-w-0 flex-col gap-4 lg:gap-6",
            // Phones show one thing at a time. An earlier decision stays above the cards.
            (asks || decided) && "max-lg:hidden"
          )}
        >
          <DoctorPart
            clinic={clinic}
            clinicId={clinicId}
            check={getCheck("doctor", text.doctorCheck)}
            text={text}
          />
          <div className="grid items-start gap-4 lg:grid-cols-[repeat(auto-fit,minmax(min(18.75rem,100%),1fr))] lg:gap-6">
            <ClinicPart
              clinic={clinic}
              check={getCheck("clinic", text.clinicCheck)}
              text={text}
            />
            <PaymentPart
              clinic={clinic}
              check={getCheck("payment", text.upiCheck)}
              text={text}
            />
          </div>
        </div>
        {hasPanel && (
          <section
            ref={panelRef}
            tabIndex={-1}
            aria-label={text.decision}
            className={cn(
              "min-w-0 rounded-xl border bg-card p-4 text-card-foreground outline-none lg:sticky lg:top-6 lg:p-6",
              (decided || !isToCheck) && "p-6",
              // Phones have these buttons at the bottom.
              decision ? "max-lg:hidden" : "max-lg:order-first"
            )}
          >
            {isToCheck && (
              // Phones show only the reasons here.
              <h2 className="mb-4 type-heading max-lg:hidden">
                {text.decision}
              </h2>
            )}
            {decision || panelContent}
          </section>
        )}
      </div>
    </PageFrame>
  )
}

type PartProps = {
  clinic: ClinicReviewResponse
  check: Parameters<typeof ReviewSection>[0]["check"]
  text: ClinicReviewText
}

function DoctorPart({
  clinic,
  clinicId,
  check,
  text,
}: PartProps & { clinicId: string }) {
  const language = useLanguageStore((state) => state.language)
  const { doctors, certificate } = clinic
  const councilUrl = getCouncilUrl(doctors[0]?.medicalCouncil ?? null)

  return (
    <ReviewSection step={1} title={text.doctor} check={check}>
      <div className="grid items-start gap-4 sm:grid-cols-[repeat(auto-fit,minmax(min(13.75rem,100%),1fr))]">
        <div className="flex min-w-0 flex-col gap-3">
          {doctors.map((doctor, index) => (
            <DetailRows
              // Nothing else tells two doctors apart here, and the list does not move.
              key={index}
              rows={[
                {
                  label:
                    doctors.length > 1
                      ? text.doctorNumber(index + 1)
                      : text.name,
                  value: doctor.name,
                },
                ...toRows([
                  [text.number, doctor.registrationNumber],
                  [
                    text.council,
                    doctor.medicalCouncil &&
                      completeProfileText[language].councils[
                        doctor.medicalCouncil
                      ],
                  ],
                  [
                    text.specialization,
                    doctor.specialization &&
                      specializations[doctor.specialization].name[language],
                  ],
                ]),
              ]}
            />
          ))}
          {councilUrl && (
            <a
              href={councilUrl}
              target="_blank"
              rel="noreferrer"
              className={outlineLinkClass}
            >
              <ExternalLink className="size-5" aria-hidden />
              {text.openCouncil}
              <span className="sr-only">({text.newTab})</span>
            </a>
          )}
        </div>
        {certificate ? (
          <CertificateView
            key={`${certificate.name} ${clinic.since}`}
            certificate={certificate}
            url={getCertificateUrl(clinicId, clinic.since ?? "")}
            text={text}
          />
        ) : (
          <p className="rounded-lg bg-muted p-3 type-body">
            {text.noCertificate}
          </p>
        )}
      </div>
    </ReviewSection>
  )
}

function ClinicPart({ clinic, check, text }: PartProps) {
  const { name, address, area, city, phone, location, timings } = clinic
  const hasDays =
    timings !== null &&
    timings.weekdays.length > 0 &&
    (timings.morning.isOpen || timings.evening.isOpen)

  return (
    <ReviewSection step={2} title={text.clinic} check={check}>
      <DetailRows
        rows={toRows([
          [text.name, name],
          // All of it: the admin has to find this place.
          [
            text.address,
            [...new Set([address, area, city].filter(Boolean))].join(", "),
          ],
          [
            text.phone,
            phone && (
              <span className="whitespace-nowrap">
                +91 {formatPhone(phone)}
              </span>
            ),
          ],
          [text.timings, hasDays && <ClinicTimings {...timings} />],
          [text.tokens, timings && getTokens(timings, text)],
        ])}
      />
      <div className="flex flex-wrap gap-2 empty:hidden">
        {location && (
          <DirectionsLink
            clinic={location}
            variant="outline"
            label={text.map}
            icon={MapPin}
            className={cn(outlineClass, "flex-[1_1_7.5rem] px-3")}
          />
        )}
        {phone && (
          <a
            href={`tel:+91${phone}`}
            className={cn(outlineLinkClass, "flex-[1_1_7.5rem] px-3")}
          >
            <Phone className="size-5" aria-hidden />
            {text.call}
          </a>
        )}
      </div>
    </ReviewSection>
  )
}

function PaymentPart({ clinic, check, text }: PartProps) {
  const { doctors, paymentMode, upiId } = clinic

  return (
    <ReviewSection step={3} title={text.payment} check={check}>
      <DetailRows
        rows={toRows([
          ...doctors.map(({ name, fee }): Row => [
            doctors.length > 1 ? name : text.fee,
            fee !== null && formatFee(fee),
          ]),
          [text.patientsPay, paymentMode && text.modes[paymentMode]],
          [text.upiId, upiId && <span className="break-all">{upiId}</span>],
        ])}
      />
      {check && (
        <p className="type-caption text-muted-foreground">{text.upiHelp}</p>
      )}
    </ReviewSection>
  )
}

const outlineClass =
  "border-input bg-card hover:bg-accent dark:bg-card dark:hover:bg-accent"
const outlineLinkClass = cn(
  buttonVariants({ variant: "outline" }),
  appButtonSizes.default,
  outlineClass
)

type Row = [label: string, value: ReactNode]

/** Leaves out what is not known, such as an unfinished part of a clinic that was sent back. */
function toRows(rows: Row[]) {
  return rows
    .filter(([, value]) => Boolean(value))
    .map(([label, value]) => ({ label, value }))
}

/** "20 each morning, 30 each evening" */
function getTokens(
  { morning, evening }: NonNullable<ClinicReviewResponse["timings"]>,
  text: ClinicReviewText
) {
  return [
    morning.isOpen && morning.tokens && text.eachMorning(morning.tokens),
    evening.isOpen && evening.tokens && text.eachEvening(evening.tokens),
  ]
    .filter(Boolean)
    .join(", ")
}

function describeDecision(
  decision: ClinicDecision,
  clinicName: string,
  text: ClinicReviewText
) {
  const { kind } = decision
  switch (decision.kind) {
    case "verify":
      return {
        kind,
        title: text.verified,
        detail: text.verifiedDetail(clinicName),
      }
    case "sendBack":
      return {
        kind,
        title: text.sentBack,
        detail: text.ownerSees(text.sentBackReasons[decision.reason]),
      }
    case "block":
      return {
        kind,
        title: text.blocked,
        detail: text.ownerSees(text.blockReasons[decision.reason]),
      }
  }
}

function isConflict(error: Error) {
  return error instanceof ApiError && error.code === "CLINIC_CHANGED"
}

/** undefined when the page already says that the clinic has changed. */
function getSaveError(error: Error, text: ClinicReviewText) {
  if (isConflict(error)) return undefined
  return error instanceof ApiError && error.code === "UPI_NOT_READY"
    ? text.upiNotReady
    : text.saveFailed
}

type PageFrameProps = {
  title: string
  status?: ReactNode
  subtitle?: ReactNode
  actionBar?: ReactNode
  text: ClinicReviewText
  children: ReactNode
}

function PageFrame({ text, children, ...layout }: PageFrameProps) {
  const { data: list } = useAdminClinics()
  const toCheck =
    list?.clinics.filter(({ status }) => status === "TO_CHECK").length ?? 0

  return (
    <StaffLayout
      page="adminClinics"
      counts={{ adminClinics: toCheck }}
      heading={text.heading}
      back={{
        to: ADMIN_CLINICS_PATH,
        label: text.backToClinics,
        desktopLabel: text.clinics,
      }}
      {...layout}
    >
      <main>{children}</main>
    </StaffLayout>
  )
}
