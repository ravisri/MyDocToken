import { useRef, type MouseEvent, type ReactNode } from "react"
import type { DoctorProfile } from "@shared/doctors"
import { cn } from "cn"
import { ArrowLeft, BadgeCheck, Star } from "lucide-react"
import { Link, useLocation, useNavigate, useParams } from "react-router-dom"

import { useDoctor } from "@/api/doctors"
import { AppButton, appButtonSizes } from "@/components/app/AppButton"
import { BookToken } from "@/components/app/BookToken"
import { ClinicCard } from "@/components/app/ClinicCard"
import { MessageCard } from "@/components/app/MessageCard"
import { PatientLayout } from "@/components/app/PatientLayout"
import { PhoneHeader } from "@/components/app/PhoneHeader"
import { ReviewsCard } from "@/components/app/ReviewsCard"
import { SeatsCard } from "@/components/app/SeatsCard"
import { TimingsCard } from "@/components/app/TimingsCard"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError } from "@/lib/api-client"
import { readDoctorLinkState } from "@/lib/doctor-link-state"
import { getInitial } from "@/lib/get-initial"
import { isFailed } from "@/lib/is-failed"
import {
  doctorProfileText,
  type DoctorProfileText,
} from "@/pages/doctor-profile-text"
import { useLanguageStore } from "@/stores/language-store"

/** P3. One doctor: fee, rating, tokens left, timings, clinic and reviews. */
export function DoctorProfilePage() {
  const { doctorId = "" } = useParams()
  const language = useLanguageStore((state) => state.language)
  const text = doctorProfileText[language]
  const navigate = useNavigate()
  const linkState = readDoctorLinkState(useLocation().state)
  const from = linkState?.from ?? "doctors"
  const backTo = from === "home" ? "/" : "/doctors"

  const mainRef = useRef<HTMLElement>(null)
  const doctorQuery = useDoctor(doctorId)
  const doctor = doctorQuery.data
  const isLoading = !doctor && !isFailed(doctorQuery)

  /** Coming from a card, a real "Back" keeps the filters and scroll position of the list. */
  function handleBackClick(event: MouseEvent) {
    const opensNewTab = event.ctrlKey || event.metaKey || event.shiftKey
    if (!linkState || opensNewTab) return
    event.preventDefault()
    void navigate(-1)
  }

  function renderContent(): ReactNode {
    if (doctor) return <DoctorDetails doctor={doctor} text={text} />
    if (isNotFound(doctorQuery.error)) {
      return (
        <MessageCard title={text.notFound} detail={text.notFoundDetail}>
          <Link
            to="/doctors"
            className={cn(buttonVariants(), appButtonSizes.default)}
          >
            {text.seeDoctors}
          </Link>
        </MessageCard>
      )
    }
    if (isFailed(doctorQuery)) {
      return (
        <MessageCard title={text.loadFailed} detail={text.checkInternet}>
          <AppButton
            onClick={() => {
              void doctorQuery.refetch()
              // This button is about to disappear, so keep the focus on the page.
              mainRef.current?.focus()
            }}
          >
            {text.tryAgain}
          </AppButton>
        </MessageCard>
      )
    }
    return (
      <>
        <p role="status" className="sr-only">
          {text.loading}
        </p>
        <div aria-hidden className={columnsClass}>
          <Skeleton className="h-64 rounded-xl lg:order-last" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </>
    )
  }

  return (
    <PatientLayout
      section="home"
      actionBar={
        doctor ? (
          <BookToken doctor={doctor} text={text} />
        ) : (
          isLoading && <LoadingBar />
        )
      }
    >
      <div className="rounded-b-xl bg-feather text-feather-foreground md:rounded-none">
        <div className="mx-auto max-w-300 px-4 pt-3 md:px-6 md:pt-2 md:pb-8">
          <PhoneHeader
            backTo={backTo}
            backLabel={text.backTo[from]}
            onBackClick={handleBackClick}
          />
          <Link
            to={backTo}
            onClick={handleBackClick}
            className="hidden min-h-(--control) items-center gap-1 rounded-lg type-label md:inline-flex"
          >
            <ArrowLeft className="size-5" aria-hidden />
            {text.back[from]}
          </Link>
          {doctor ? (
            <DoctorSummary
              doctor={doctor}
              distanceKm={linkState?.distanceKm ?? null}
              text={text}
            />
          ) : (
            <h1 className="pt-5 pb-4 type-title md:pt-2 md:pb-0">
              {text.pageTitle}
            </h1>
          )}
        </div>
      </div>

      <main
        ref={mainRef}
        tabIndex={-1}
        className={cn(
          "mx-auto max-w-300 px-4 pb-6 outline-none md:px-6 md:pt-8 md:pb-16",
          // On phones, the facts card hangs 40px over this area.
          doctor ? "pt-14" : "pt-5"
        )}
      >
        {renderContent()}
      </main>
    </PatientLayout>
  )
}

/** A badly formed ID in the address gives VALIDATION. */
function isNotFound(error: Error | null) {
  return (
    error instanceof ApiError &&
    (error.code === "NOT_FOUND" || error.code === "VALIDATION")
  )
}

type DoctorSummaryProps = {
  doctor: DoctorProfile
  distanceKm: number | null
  text: DoctorProfileText
}

/** Name and key facts, on the coloured band. */
function DoctorSummary({ doctor, distanceKm, text }: DoctorSummaryProps) {
  const { name, specialization, clinic, fee, paymentMode, rating } = doctor

  return (
    <div className="mt-5 flex flex-col gap-5 md:mt-2 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-6">
      <div className="flex min-w-0 items-center gap-4">
        <span
          aria-hidden
          className="flex size-22 shrink-0 items-center justify-center rounded-full border-4 border-card bg-dusk type-title text-dusk-foreground md:size-28"
        >
          {getInitial(name)}
        </span>
        <div className="min-w-0">
          <h1 className="type-title wrap-break-word">{name}</h1>
          <p className="type-body">{text.specialist[specialization]}</p>
          {clinic.isVerified && (
            <p className="flex items-center gap-1 type-caption">
              <BadgeCheck className="size-4 shrink-0" aria-hidden />
              {text.verifiedClinic}
            </p>
          )}
        </div>
      </div>

      <div className="-mb-10 flex divide-x rounded-xl bg-card px-2 py-4 text-card-foreground md:mb-0 md:w-110">
        <Fact label={text.payment[paymentMode]}>
          ₹{fee.toLocaleString("en-IN")}
        </Fact>
        <Fact label={rating ? text.patients(rating.count) : text.noReviews}>
          <Star
            className="size-4 shrink-0 fill-current text-primary"
            aria-hidden
          />
          <span aria-hidden>{rating ? rating.average.toFixed(1) : "–"}</span>
          {rating && (
            <span className="sr-only">{text.rating(rating.average)}</span>
          )}
        </Fact>
        {distanceKm !== null && (
          <Fact label={text.fromYou}>
            {distanceKm} {text.km}
          </Fact>
        )}
      </div>
    </div>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 flex-1 px-1 text-center">
      <p className="flex items-center justify-center gap-1 type-heading">
        {children}
      </p>
      <p className="type-caption wrap-break-word text-muted-foreground">
        {label}
      </p>
    </div>
  )
}

const columnsClass =
  "grid gap-4 md:gap-6 lg:grid-cols-[minmax(0,1fr)_23.75rem] lg:items-start"

/** Keeps the place of the booking button on phones, so the bottom menu does not flash first. */
function LoadingBar() {
  return (
    <div aria-hidden>
      <Skeleton className="h-(--control) rounded-lg" />
      <Skeleton className="mx-auto mt-2 h-5.5 w-3/4" />
    </div>
  )
}

type DoctorDetailsProps = { doctor: DoctorProfile; text: DoctorProfileText }

function DoctorDetails({ doctor, text }: DoctorDetailsProps) {
  const { id, name, clinic, paymentMode, timings } = doctor

  return (
    <div className={columnsClass}>
      {/* First for phones and the keyboard. On desktop it is the right column. */}
      <div className="min-w-0 lg:order-last">
        <SeatsCard doctorId={id} paymentMode={paymentMode} text={text}>
          <div className="hidden pt-2 md:block">
            <BookToken doctor={doctor} text={text} />
          </div>
        </SeatsCard>
      </div>
      <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(18.75rem,100%),1fr))] gap-4 md:gap-6">
        <TimingsCard doctorId={id} timings={timings} text={text} />
        <ClinicCard clinic={clinic} text={text} />
        <div className="col-span-full min-w-0">
          <ReviewsCard doctorId={id} doctorName={name} text={text} />
        </div>
      </div>
    </div>
  )
}
