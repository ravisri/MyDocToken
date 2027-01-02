import { useId, useRef, useState, type ReactNode, type Ref } from "react"
import type {
  ClinicDraft,
  ClinicDraftResponse,
  SaveClinicProfileRequest,
} from "@shared/clinic-draft"
import {
  findProfileProblems,
  getPartOf,
  type ClinicProfile,
  type ProfilePart,
  type ProfileProblem,
} from "@shared/clinic-profile"
import { cn } from "cn"
import { Check, Send } from "lucide-react"
import { Link, Navigate, useLocation } from "react-router-dom"

import {
  useClinicDraft,
  useSaveClinicProfile,
  useSendClinic,
  useUploadCertificate,
} from "@/api/clinic-draft"
import { AppButton, appButtonSizes } from "@/components/app/AppButton"
import { CertificatePicker } from "@/components/app/CertificatePicker"
import { ClinicLocation } from "@/components/app/ClinicLocation"
import { ClinicProgress } from "@/components/app/ClinicProgress"
import { ClinicSaved } from "@/components/app/ClinicSaved"
import { ClinicSetupHeader } from "@/components/app/ClinicSetupHeader"
import { DoctorDetailsSection } from "@/components/app/DoctorDetailsSection"
import { FieldErrorText } from "@/components/app/FieldErrorText"
import { LoadingActionBar } from "@/components/app/LoadingActionBar"
import { MessageCard } from "@/components/app/MessageCard"
import { PatientLayout } from "@/components/app/PatientLayout"
import { PaymentSection } from "@/components/app/PaymentSection"
import { ReadyChip } from "@/components/app/ProfileSection"
import { TimingsSection } from "@/components/app/TimingsSection"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  cleanProfile,
  focusProblem,
  getNewProfile,
  isSameRequest,
} from "@/lib/clinic-profile"
import {
  CLINIC_STATUS_PATH,
  isDecided,
  opensProfileForm,
  START_CLINIC_PATH,
} from "@/lib/clinic-setup"
import { isFailed } from "@/lib/is-failed"
import { useUnsavedWarning } from "@/lib/use-unsaved-warning"
import {
  completeProfileText,
  type CompleteProfileText,
} from "@/pages/complete-profile-text"
import { startClinicText } from "@/pages/start-clinic-text"
import { useLanguageStore } from "@/stores/language-store"

/** Shown while the owner types. The others wait until they press "Send". */
const liveProblems: ProfileProblem[] = [
  "weekdays",
  "noSession",
  "morningTimes",
  "eveningTimes",
  "overlap",
]

/** O2. The owner completes the clinic from O1, and sends it for checking. */
export function CompleteProfilePage() {
  const text = completeProfileText[useLanguageStore((state) => state.language)]
  const query = useClinicDraft()

  if (isFailed(query)) {
    return (
      <PageFrame text={text}>
        <MessageCard title={text.loadFailed} detail={text.checkInternet}>
          <AppButton onClick={() => void query.refetch()}>
            {text.tryAgain}
          </AppButton>
        </MessageCard>
      </PageFrame>
    )
  }
  if (!query.data) {
    return (
      <PageFrame text={text} actionBar={<LoadingActionBar />}>
        <p role="status" className="sr-only">
          {text.loading}
        </p>
        <Skeleton aria-hidden className="h-160 rounded-xl" />
      </PageFrame>
    )
  }
  // The name and place come first.
  if (!query.data.draft) return <Navigate to={START_CLINIC_PATH} replace />
  if (isDecided(query.data)) return <Navigate to={CLINIC_STATUS_PATH} replace />
  return (
    <ProfileEditor saved={query.data} draft={query.data.draft} text={text} />
  )
}

type ProfileEditorProps = {
  saved: ClinicDraftResponse
  draft: ClinicDraft
  text: CompleteProfileText
}

/** Opens when the saved profile is known, so that loading never replaces what someone types. */
function ProfileEditor({ saved, draft, text }: ProfileEditorProps) {
  const { certificate, sentAt, canUseUpi } = saved
  const formId = useId()
  const pageRef = useRef<HTMLElement>(null)
  const save = useSaveClinicProfile()
  const send = useSendClinic()
  const upload = useUploadCertificate()
  // What the form would show without any typing.
  const [start, setStart] = useState(() => toRequest(saved, draft))
  const [typed, setTyped] = useState(start)
  const [hasTried, setHasTried] = useState(false)
  const linkState: unknown = useLocation().state
  const [isChanging, setIsChanging] = useState(opensProfileForm(linkState))
  // Stays after the location is added, so the owner can check it on the map.
  const [needsLocation] = useState(draft.location === null)

  const isSent = sentAt !== null
  const isFormOpen = !isSent || isChanging
  const isBusy = save.isPending || send.isPending || upload.isPending
  useUnsavedWarning(
    !send.isPending && !isSameRequest(typed, start),
    text.leaveUnsaved
  )

  const { location } = typed
  const profile: ClinicProfile = canUseUpi
    ? typed.profile
    : { ...typed.profile, paymentMode: "CLINIC" }
  const problems = findProfileProblems({
    profile,
    hasLocation: location !== null,
    hasCertificate: certificate !== null,
  })
  const shownProblems = new Set(
    problems.filter((problem) => hasTried || liveProblems.includes(problem))
  )
  const isReady = (part: ProfilePart) =>
    !problems.some((problem) => getPartOf(problem) === part)

  function change(changes: Partial<SaveClinicProfileRequest>) {
    // The saved answer replaces the form, so it would drop what is typed while saving.
    if (save.isPending || send.isPending) return
    // Old news: "Draft saved", or what went wrong.
    save.reset()
    send.reset()
    setTyped((latest) => ({ ...latest, ...changes }))
  }

  function changeProfile(changes: Partial<ClinicProfile>) {
    change({ profile: { ...typed.profile, ...changes } })
  }

  function showSaved(answer: ClinicDraftResponse) {
    const next = toRequest(answer, answer.draft ?? draft)
    setStart(next)
    setTyped(next)
  }

  function saveDraft() {
    if (isBusy) return
    send.reset()
    save.mutate(
      { profile: cleanProfile(profile), location },
      { onSuccess: showSaved }
    )
  }

  function sendClinic() {
    if (isBusy) return
    save.reset()
    const [firstProblem] = problems
    setHasTried(firstProblem !== undefined)
    if (firstProblem !== undefined) {
      if (pageRef.current) focusProblem(pageRef.current, firstProblem)
      return
    }
    send.mutate(
      { profile: cleanProfile(profile), location },
      {
        onSuccess: (answer) => {
          showSaved(answer)
          setIsChanging(false)
        },
      }
    )
  }

  const progress = (
    <ClinicProgress
      draft={draft}
      isSent={isSent}
      parts={[
        { title: text.doctor, isReady: isReady("doctor") },
        { title: text.timings, isReady: isReady("timings") },
        { title: text.payment, isReady: isReady("payment") },
      ]}
      text={text}
    >
      {isFormOpen && needsLocation && (
        <LocationPart
          location={location}
          error={shownProblems.has("location") ? text.locationError : undefined}
          text={text}
          onLocationChange={(next) => change({ location: next })}
        />
      )}
    </ClinicProgress>
  )

  if (!isFormOpen) {
    return (
      <PageFrame text={text} aside={progress} isAsideOnPhones={false}>
        <ClinicSaved title={text.sent} detail={text.sentDetail}>
          <Link
            to={CLINIC_STATUS_PATH}
            className={cn(buttonVariants(), appButtonSizes.default)}
          >
            {text.seeStatus}
          </Link>
          <AppButton
            variant="ghost"
            onClick={() => setIsChanging(true)}
            className="text-primary"
          >
            {text.change}
          </AppButton>
        </ClinicSaved>
      </PageFrame>
    )
  }

  const actions = (
    <div className="flex flex-col gap-2">
      {/* Always on the page, so screen readers notice when the words change. */}
      <div role="status">
        {save.isSuccess && (
          <p className="flex items-center gap-2 rounded-lg bg-success-soft px-4 py-3 type-label text-success-soft-foreground">
            <Check className="size-5 shrink-0" aria-hidden />
            {text.saved}
          </p>
        )}
        {save.isError && (
          <FieldErrorText className="mt-0">{text.saveFailed}</FieldErrorText>
        )}
        {send.isError && (
          <FieldErrorText className="mt-0">{text.sendFailed}</FieldErrorText>
        )}
        {hasTried && problems.length > 0 && save.isIdle && send.isIdle && (
          <FieldErrorText className="mt-0 min-h-7">
            {text.completeParts}
          </FieldErrorText>
        )}
      </div>
      <div className="flex flex-wrap-reverse gap-2">
        <AppButton
          type="button"
          variant="outline"
          // Not "disabled" while waiting: that would take the keyboard focus away.
          aria-disabled={isBusy}
          onClick={saveDraft}
          className="flex-[1_1_6.25rem] border-input bg-card hover:bg-accent aria-disabled:cursor-wait aria-disabled:opacity-70 dark:bg-card dark:hover:bg-accent"
        >
          {save.isPending ? text.saving : text.save}
        </AppButton>
        <AppButton
          type="submit"
          // On phones the button is outside the form.
          form={formId}
          aria-disabled={isBusy}
          className="flex-[2_1_11.875rem] aria-disabled:cursor-wait aria-disabled:opacity-70"
        >
          <Send className="size-5" aria-hidden />
          {send.isPending ? text.sending : text.send}
        </AppButton>
      </div>
      {isSent && (
        <p className="type-caption text-muted-foreground">
          {text.changeRestarts}
        </p>
      )}
    </div>
  )

  const partProps = {
    profile,
    shownProblems,
    text,
    onProfileChange: changeProfile,
  }

  return (
    <PageFrame
      text={text}
      actionBar={actions}
      aside={progress}
      pageRef={pageRef}
    >
      <form
        id={formId}
        noValidate
        aria-label={text.title}
        onSubmit={(event) => {
          event.preventDefault()
          sendClinic()
        }}
        className="flex min-w-0 flex-col gap-4 md:gap-6"
      >
        <DoctorDetailsSection {...partProps} isReady={isReady("doctor")}>
          <CertificatePicker
            savedName={certificate?.name ?? null}
            upload={upload}
            isBlocked={save.isPending || send.isPending}
            isMissing={shownProblems.has("certificate")}
            text={text}
          />
        </DoctorDetailsSection>
        <TimingsSection {...partProps} isReady={isReady("timings")} />
        <PaymentSection
          {...partProps}
          isReady={isReady("payment")}
          canUseUpi={canUseUpi}
        />
        <div className="hidden md:block">{actions}</div>
      </form>
    </PageFrame>
  )
}

function toRequest(
  { profile, canUseUpi }: ClinicDraftResponse,
  { location }: ClinicDraft
): SaveClinicProfileRequest {
  return { profile: profile ?? getNewProfile(canUseUpi), location }
}

type LocationPartProps = {
  location: ClinicDraft["location"]
  error?: string
  text: CompleteProfileText
  onLocationChange: (location: ClinicDraft["location"]) => void
}

/** The question from O1 again, for an owner who was not at the clinic then. */
function LocationPart({
  location,
  error,
  text,
  onLocationChange,
}: LocationPartProps) {
  const o1Text = startClinicText[useLanguageStore((state) => state.language)]

  return (
    <div data-field="location" className="flex flex-col gap-3">
      <hr />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="type-label">{o1Text.location}</h3>
          <p className="type-caption text-muted-foreground">
            {o1Text.locationDetail}
          </p>
        </div>
        <ReadyChip isReady={location !== null} text={text} />
      </div>
      <div>
        <ClinicLocation
          location={location}
          text={o1Text}
          onLocationChange={onLocationChange}
        />
        <div role="alert">
          {error && <FieldErrorText className="mt-1">{error}</FieldErrorText>}
        </div>
      </div>
    </div>
  )
}

type PageFrameProps = {
  text: CompleteProfileText
  actionBar?: ReactNode
  /** Above the form on phones, and beside it on desktop. */
  aside?: ReactNode
  isAsideOnPhones?: boolean
  pageRef?: Ref<HTMLElement>
  /** The form, or what is shown in its place. */
  children: ReactNode
}

function PageFrame({
  text,
  actionBar,
  aside,
  isAsideOnPhones = true,
  pageRef,
  children,
}: PageFrameProps) {
  return (
    <PatientLayout actionBar={actionBar}>
      <ClinicSetupHeader
        step={2}
        title={text.title}
        backTo={START_CLINIC_PATH}
        backLabel={text.back}
        desktopBackLabel={text.backShort}
      />
      <main
        ref={pageRef}
        className="relative mx-auto -mt-14 grid max-w-300 items-start gap-4 px-4 pb-6 md:-mt-18 md:gap-6 md:px-6 md:pb-16 lg:grid-cols-[minmax(0,1fr)_21.25rem]"
      >
        {aside && (
          <div
            className={cn(
              "min-w-0 lg:sticky lg:top-6 lg:col-start-2 lg:row-start-1",
              !isAsideOnPhones && "hidden lg:block"
            )}
          >
            {aside}
          </div>
        )}
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">{children}</div>
      </main>
    </PatientLayout>
  )
}
