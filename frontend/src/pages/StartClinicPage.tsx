import { useId, useState, type ReactNode } from "react"
import type { ClinicDraft } from "@shared/clinic-draft"
import { cn } from "cn"
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  ClipboardList,
  FileBadge,
  IndianRupee,
  ShieldCheck,
  Smartphone,
} from "lucide-react"
import { Link, Navigate } from "react-router-dom"

import { useCurrentUser } from "@/api/auth"
import { useClinicDraft, useSaveClinicDraft } from "@/api/clinic-draft"
import { AppButton, appButtonSizes } from "@/components/app/AppButton"
import { ClinicSaved } from "@/components/app/ClinicSaved"
import { ClinicSetupHeader } from "@/components/app/ClinicSetupHeader"
import { LoadingActionBar } from "@/components/app/LoadingActionBar"
import { MessageCard } from "@/components/app/MessageCard"
import { PatientLayout } from "@/components/app/PatientLayout"
import { StartClinicForm } from "@/components/app/StartClinicForm"
import { StepList } from "@/components/app/StepList"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  CLINIC_SETUP_PATH,
  CLINIC_STATUS_PATH,
  getNewDraft,
  isDecided,
  isSameDraft,
} from "@/lib/clinic-setup"
import { isFailed } from "@/lib/is-failed"
import { useUnsavedWarning } from "@/lib/use-unsaved-warning"
import {
  startClinicText,
  type StartClinicText,
} from "@/pages/start-clinic-text"
import { useLanguageStore } from "@/stores/language-store"

/** O1. An owner starts to add a clinic, or changes what they saved before. */
export function StartClinicPage() {
  const text = startClinicText[useLanguageStore((state) => state.language)]
  const { data: user } = useCurrentUser()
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
  if (!query.data || !user) {
    return (
      <PageFrame text={text} actionBar={<LoadingActionBar />}>
        <p role="status" className="sr-only">
          {text.loading}
        </p>
        <Skeleton aria-hidden className="h-160 rounded-xl" />
      </PageFrame>
    )
  }
  if (isDecided(query.data)) return <Navigate to={CLINIC_STATUS_PATH} replace />
  return (
    <DraftEditor
      savedDraft={query.data.draft}
      isSent={query.data.sentAt !== null}
      userName={user.name}
      text={text}
    />
  )
}

type DraftEditorProps = {
  /** null before the first save. */
  savedDraft: ClinicDraft | null
  /** Our admin is checking it. */
  isSent: boolean
  userName: string
  text: StartClinicText
}

/** Opens when the saved draft is known, so that loading never replaces what someone types. */
function DraftEditor({ savedDraft, isSent, userName, text }: DraftEditorProps) {
  const formId = useId()
  const save = useSaveClinicDraft()
  // What the form would show without any typing.
  const [start, setStart] = useState(savedDraft ?? getNewDraft(userName))
  const [draft, setDraft] = useState(start)
  const [isSaved, setIsSaved] = useState(false)

  useUnsavedWarning(!isSameDraft(draft, start), text.leaveUnsaved)

  function changeDraft(update: (latest: ClinicDraft) => ClinicDraft) {
    // The saved answer replaces the form, so it would drop what is typed while saving.
    if (save.isPending) return
    if (save.isError) save.reset()
    setDraft(update)
  }

  function submit(request: ClinicDraft) {
    if (save.isPending) return
    save.mutate(request, {
      onSuccess: ({ draft: saved }) => {
        setStart(saved ?? request)
        setDraft(saved ?? request)
        setIsSaved(true)
      },
    })
  }

  if (isSaved) {
    return (
      <PageFrame text={text}>
        <ClinicSaved title={text.saved(draft.name)} detail={text.savedDetail}>
          <Link
            to={CLINIC_SETUP_PATH}
            className={cn(buttonVariants(), appButtonSizes.default)}
          >
            {text.completeProfile}
            <ArrowRight className="size-5" aria-hidden />
          </Link>
          <AppButton
            variant="ghost"
            onClick={() => setIsSaved(false)}
            className="text-primary"
          >
            {text.change}
          </AppButton>
        </ClinicSaved>
      </PageFrame>
    )
  }

  const saveArea = (
    <div className="flex flex-col gap-2">
      {save.isError && (
        <p role="alert" className="type-label text-destructive">
          {text.saveFailed}
        </p>
      )}
      <AppButton
        type="submit"
        // On phones the button is outside the form.
        form={formId}
        // Not "disabled" while waiting: that would take the keyboard focus away.
        aria-disabled={save.isPending}
        className="w-full aria-disabled:cursor-wait aria-disabled:opacity-70"
      >
        {save.isPending ? text.saving : text.save}
        <ArrowRight className="size-5" aria-hidden />
      </AppButton>
      {isSent && (
        <p className="type-caption text-muted-foreground">
          {text.changeRestarts}
        </p>
      )}
    </div>
  )

  return (
    <PageFrame text={text} actionBar={saveArea}>
      <StartClinicForm
        id={formId}
        draft={draft}
        userName={userName}
        text={text}
        onDraftChange={changeDraft}
        onSubmit={submit}
      >
        <div className="hidden md:block">{saveArea}</div>
      </StartClinicForm>
    </PageFrame>
  )
}

type PageFrameProps = {
  text: StartClinicText
  actionBar?: ReactNode
  /** The form, or what is shown in its place. */
  children: ReactNode
}

function PageFrame({ text, actionBar, children }: PageFrameProps) {
  return (
    <PatientLayout actionBar={actionBar}>
      <ClinicSetupHeader
        step={1}
        title={text.title}
        subtitle={text.subtitle}
        backTo="/"
        backLabel={text.backHome}
      />
      <main className="relative mx-auto -mt-14 grid max-w-300 items-start gap-4 px-4 pb-6 md:-mt-18 md:gap-6 md:px-6 md:pb-16 lg:grid-cols-[minmax(0,1fr)_21.25rem]">
        <div className="min-w-0">{children}</div>
        <div className="flex min-w-0 flex-col gap-4 md:gap-6">
          <KeepReady text={text} />
          <WhatHappensNext text={text} />
        </div>
      </main>
    </PatientLayout>
  )
}

const cardClass =
  "flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground md:p-6"

function KeepReady({ text }: { text: StartClinicText }) {
  const items = [
    { icon: FileBadge, label: text.registrationNumber },
    { icon: Clock, label: text.timings },
    { icon: IndianRupee, label: text.fee },
    { icon: Smartphone, label: text.upiId },
  ]

  return (
    <section className={cardClass}>
      <h2 className="type-heading">{text.keepReady}</h2>
      <ul className="flex flex-col gap-3">
        {items.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-3 type-body">
            <Icon className="size-5 shrink-0 text-primary" aria-hidden />
            {label}
          </li>
        ))}
      </ul>
    </section>
  )
}

function WhatHappensNext({ text }: { text: StartClinicText }) {
  return (
    <section className={cardClass}>
      <h2 className="type-heading">{text.nextTitle}</h2>
      <StepList
        steps={[
          {
            icon: ClipboardList,
            title: text.nextProfile,
            detail: text.nextProfileDetail,
          },
          {
            icon: ShieldCheck,
            title: text.nextCheck,
            detail: text.nextCheckDetail,
          },
          {
            icon: CalendarCheck,
            title: text.nextBook,
            detail: text.nextBookDetail,
          },
        ]}
      />
    </section>
  )
}
