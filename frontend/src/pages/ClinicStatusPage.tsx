import type { ReactNode } from "react"
import { cn } from "cn"
import { CalendarCheck, Check, Clock, Pencil } from "lucide-react"
import { Link, Navigate } from "react-router-dom"

import { useClinicDraft } from "@/api/clinic-draft"
import { AppButton, appButtonSizes } from "@/components/app/AppButton"
import { ClinicLive } from "@/components/app/ClinicLive"
import { ClinicSetupHeader } from "@/components/app/ClinicSetupHeader"
import { ClinicStatusChip } from "@/components/app/ClinicStatusChip"
import { ClinicSummary } from "@/components/app/ClinicSummary"
import { MessageCard } from "@/components/app/MessageCard"
import { PatientLayout } from "@/components/app/PatientLayout"
import { StepList } from "@/components/app/StepList"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  CLINIC_SETUP_PATH,
  openProfileForm,
  START_CLINIC_PATH,
} from "@/lib/clinic-setup"
import { formatSentDay } from "@/lib/format-session"
import { isFailed } from "@/lib/is-failed"
import {
  clinicStatusText,
  type ClinicStatusText,
} from "@/pages/clinic-status-text"
import { useLanguageStore } from "@/stores/language-store"

/**
 * O3. Where the clinic stands after the owner sent it. Home and the footer link here for
 * everyone, so it also sends people to the step they still have to do.
 */
export function ClinicStatusPage() {
  const language = useLanguageStore((state) => state.language)
  const text = clinicStatusText[language]
  const query = useClinicDraft()

  if (isFailed(query)) {
    return (
      <PageFrame header={<PlainHeader text={text} />}>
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
      <PageFrame header={<PlainHeader text={text} />}>
        <p role="status" className="sr-only">
          {text.loading}
        </p>
        <Skeleton aria-hidden className="h-80 rounded-xl" />
      </PageFrame>
    )
  }

  const { draft, profile, sentAt, sentBackReason, serverDate } = query.data
  const { blockedReason, verified } = query.data
  if (!draft) return <Navigate to={START_CLINIC_PATH} replace />

  if (verified) {
    return (
      <PageFrame
        header={
          <ClinicSetupHeader
            status={<ClinicStatusChip status="VERIFIED" />}
            title={text.live}
            subtitle={text.liveDetail}
            backTo="/"
            backLabel={text.backHome}
          />
        }
        aside={
          <ClinicSummary
            draft={draft}
            profile={profile}
            status="VERIFIED"
            text={text}
          />
        }
      >
        <ClinicLive verified={verified} text={text} />
      </PageFrame>
    )
  }

  if (blockedReason !== null) {
    return (
      <PageFrame
        header={
          <ClinicSetupHeader
            status={<ClinicStatusChip status="BLOCKED" />}
            title={text.blocked}
            subtitle={text.blockedDetail}
            backTo="/"
            backLabel={text.backHome}
            hasBird={false}
          />
        }
        aside={
          <ClinicSummary
            draft={draft}
            profile={profile}
            status="BLOCKED"
            text={text}
          />
        }
      >
        <StatusCard title={text.whyBlocked}>
          <p className="rounded-lg bg-destructive-soft px-4 py-3 type-body text-destructive-soft-foreground">
            {text.blockReasons[blockedReason]}
          </p>
          <p className="type-body">{text.canOpenAgain}</p>
        </StatusCard>
      </PageFrame>
    )
  }

  if (sentAt !== null) {
    return (
      <PageFrame
        header={
          <ClinicSetupHeader
            step={3}
            status={<ClinicStatusChip status="TO_CHECK" />}
            title={text.checking}
            subtitle={text.checkingDetail}
            backTo="/"
            backLabel={text.backHome}
          />
        }
        aside={
          <ClinicSummary
            draft={draft}
            profile={profile}
            status="TO_CHECK"
            text={text}
          >
            <div>
              <Link
                to={CLINIC_SETUP_PATH}
                state={openProfileForm}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  appButtonSizes.default,
                  "w-full border-input bg-card hover:bg-accent dark:bg-card dark:hover:bg-accent"
                )}
              >
                <Pencil className="size-5" aria-hidden />
                {text.change}
              </Link>
              <p className="mt-2 type-caption text-muted-foreground">
                {text.changeRestarts}
              </p>
            </div>
          </ClinicSummary>
        }
      >
        <StatusCard title={text.happening}>
          <StepList
            steps={[
              {
                icon: Check,
                title: text.youSent,
                detail: formatSentDay(sentAt, serverDate, language),
                tone: "done",
              },
              {
                icon: Clock,
                title: text.weCheck,
                detail: text.now,
                tone: "now",
              },
              {
                icon: CalendarCheck,
                title: text.patientsBook,
                detail: text.afterCheck,
                tone: "next",
              },
            ]}
          />
        </StatusCard>
      </PageFrame>
    )
  }

  // Not sent yet: the owner continues on O2.
  if (sentBackReason === null) {
    return <Navigate to={CLINIC_SETUP_PATH} replace />
  }
  return (
    <PageFrame
      header={
        <ClinicSetupHeader
          status={<ClinicStatusChip status="DRAFT" />}
          title={text.sentBack}
          subtitle={text.sentBackDetail}
          backTo="/"
          backLabel={text.backHome}
        />
      }
      aside={
        <ClinicSummary
          draft={draft}
          profile={profile}
          status="DRAFT"
          text={text}
        />
      }
    >
      <StatusCard title={text.message}>
        <p className="rounded-lg bg-warning-soft px-4 py-3 type-body text-warning-soft-foreground">
          {text.sentBackReasons[sentBackReason]}
        </p>
        <Link
          to={CLINIC_SETUP_PATH}
          className={cn(buttonVariants(), appButtonSizes.default)}
        >
          <Pencil className="size-5" aria-hidden />
          {text.correct}
        </Link>
      </StatusCard>
    </PageFrame>
  )
}

/** Without a step: the page does not know yet where this person belongs. */
function PlainHeader({ text }: { text: ClinicStatusText }) {
  return (
    <ClinicSetupHeader
      title={text.yourClinic}
      backTo="/"
      backLabel={text.backHome}
    />
  )
}

type StatusCardProps = { title: string; children: ReactNode }

function StatusCard({ title, children }: StatusCardProps) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground md:p-6">
      <h2 className="type-heading">{title}</h2>
      {children}
    </section>
  )
}

type PageFrameProps = {
  header: ReactNode
  /** Below the rest on phones, and beside it on desktop. */
  aside?: ReactNode
  children: ReactNode
}

function PageFrame({ header, aside, children }: PageFrameProps) {
  return (
    <PatientLayout>
      {header}
      <main className="relative mx-auto -mt-14 grid max-w-300 items-start gap-4 px-4 pb-6 md:-mt-18 md:gap-6 md:px-6 md:pb-16 lg:grid-cols-[minmax(0,1fr)_21.25rem]">
        <div className="min-w-0">{children}</div>
        {aside && <div className="min-w-0">{aside}</div>}
      </main>
    </PatientLayout>
  )
}
