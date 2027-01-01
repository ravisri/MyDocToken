import { useEffect, useRef, type MouseEvent, type ReactNode } from "react"
import type {
  DoctorAvailabilityResponse,
  DoctorProfile,
  SessionAvailability,
} from "@shared/doctors"
import { cn } from "cn"
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom"

import { useCreateBooking } from "@/api/bookings"
import { useDoctor, useDoctorAvailability } from "@/api/doctors"
import { AppButton, appButtonSizes } from "@/components/app/AppButton"
import { BookingHeader } from "@/components/app/BookingHeader"
import { BookingSummary } from "@/components/app/BookingSummary"
import { DayPicker } from "@/components/app/DayPicker"
import { LoadingActionBar } from "@/components/app/LoadingActionBar"
import { MessageCard } from "@/components/app/MessageCard"
import { PatientLayout } from "@/components/app/PatientLayout"
import { SessionPicker } from "@/components/app/SessionPicker"
import { TokenTicket } from "@/components/app/TokenTicket"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError } from "@/lib/api-client"
import { findNextOpenSession } from "@/lib/availability"
import {
  pickSession,
  readBookingChoice,
  toBookingParams,
  type BookingChoice,
} from "@/lib/booking-choice"
import {
  formatClock,
  formatDate,
  formatDay,
  formatTimeRange,
} from "@/lib/format-session"
import { isFailed } from "@/lib/is-failed"
import { bookingText, type BookingText } from "@/pages/booking-text"
import { useLanguageStore } from "@/stores/language-store"

const columnsClass =
  "grid gap-6 lg:grid-cols-[minmax(0,1fr)_23.75rem] lg:items-start"

/** P4. Choose a day and a session, then hold a seat. */
export function BookingPage() {
  const { doctorId = "" } = useParams()
  const language = useLanguageStore((state) => state.language)
  const text = bookingText[language]
  const navigate = useNavigate()
  const location = useLocation()
  const mainRef = useRef<HTMLElement>(null)

  const doctorQuery = useDoctor(doctorId)
  const availabilityQuery = useDoctorAvailability(doctorId)
  const doctor = doctorQuery.data
  const availability = availabilityQuery.data
  const hasFailed = isFailed(doctorQuery) || isFailed(availabilityQuery)
  const isLoading = !hasFailed && !(doctor && availability)
  const profilePath = `/doctors/${encodeURIComponent(doctorId)}`

  /** Coming from P3, a real "Back" keeps what P3 knows, such as the distance. */
  function handleBackClick(event: MouseEvent) {
    const opensNewTab = event.ctrlKey || event.metaKey || event.shiftKey
    if (!isFromProfile(location.state) || opensNewTab) return
    event.preventDefault()
    void navigate(-1)
  }

  const header = (
    <BookingHeader
      title={text.title}
      subtitle={doctor && `${doctor.name}, ${doctor.clinic.name}`}
      step={1}
      paymentMode={doctor?.paymentMode}
      backTo={profilePath}
      backText={text.back}
      backLabel={text.backTo}
      onBackClick={handleBackClick}
    />
  )

  if (doctor && availability && findNextOpenSession(availability)) {
    return (
      <BookingForm
        header={header}
        doctor={doctor}
        availability={availability}
        text={text}
      />
    )
  }

  function renderContent(): ReactNode {
    if (isNotFound(doctorQuery.error)) {
      return (
        <MessageCard title={text.notFound} detail={text.notFoundDetail}>
          <ButtonLink to="/doctors">{text.seeDoctors}</ButtonLink>
        </MessageCard>
      )
    }
    if (hasFailed) {
      return (
        <MessageCard title={text.loadFailed} detail={text.checkInternet}>
          <AppButton
            onClick={() => {
              if (!doctor) void doctorQuery.refetch()
              if (!availability) void availabilityQuery.refetch()
              // This button is about to disappear, so keep the focus on the page.
              mainRef.current?.focus()
            }}
          >
            {text.tryAgain}
          </AppButton>
        </MessageCard>
      )
    }
    if (doctor && availability) {
      return (
        <MessageCard title={text.noTokens} detail={text.noTokensDetail}>
          <ButtonLink to={profilePath}>{text.seeDoctor}</ButtonLink>
        </MessageCard>
      )
    }
    return (
      <>
        <p role="status" className="sr-only">
          {text.loading}
        </p>
        <div aria-hidden className={columnsClass}>
          <Skeleton className="h-90 rounded-xl" />
          <Skeleton className="h-40 rounded-xl" />
        </div>
      </>
    )
  }

  return (
    <PatientLayout section="home" actionBar={isLoading && <LoadingActionBar />}>
      {header}
      <main
        ref={mainRef}
        tabIndex={-1}
        className="mx-auto max-w-300 px-4 pt-5 pb-6 outline-none md:px-6 md:pt-8 md:pb-16"
      >
        {renderContent()}
      </main>
    </PatientLayout>
  )
}

type BookingFormProps = {
  header: ReactNode
  doctor: DoctorProfile
  /** Has at least one open session. */
  availability: DoctorAvailabilityResponse
  text: BookingText
}

function BookingForm({ header, doctor, availability, text }: BookingFormProps) {
  const language = useLanguageStore((state) => state.language)
  const navigate = useNavigate()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const createBooking = useCreateBooking(doctor.id)

  const { days, serverDate } = availability
  const choiceInUrl = readBookingChoice(params, days)
  const choice = choiceInUrl ?? getFirstChoice(availability)
  const sessions =
    days.find(({ date }) => date === choice?.date)?.sessions ?? []
  const session = sessions.find(({ type }) => type === choice?.type)
  const openSession = session?.status === "OPEN" ? session : undefined

  function choose(next: BookingChoice) {
    createBooking.reset()
    saveChoice(next)
  }

  function saveChoice(next: BookingChoice) {
    setParams(toBookingParams(next), {
      // One history entry for the page, so Back leaves it at once.
      replace: true,
      preventScrollReset: true,
      state: location.state,
    })
  }

  // Keep the first choice in the URL too. Otherwise, when that session fills up, the page
  // would jump to another one without the patient noticing.
  const needsSaving = choiceInUrl === null
  useEffect(() => {
    if (needsSaving && choice) saveChoice(choice)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needsSaving])

  function handleDayChange(date: string) {
    const day = days.find((day) => day.date === date)
    const next = pickSession(day?.sessions ?? [], choice?.type ?? "MORNING")
    if (next) choose({ date, type: next.type })
  }

  function handleContinue() {
    if (!openSession || createBooking.isPending) return
    createBooking.mutate(
      { sessionId: openSession.id },
      { onSuccess: ({ id }) => void navigate(`/bookings/${id}/details`) }
    )
  }

  if (!choice) return null

  const fee = `₹${doctor.fee.toLocaleString("en-IN")}`
  const feeText = text.feeWithMode(fee, doctor.paymentMode)
  const day = formatDay(choice.date, serverDate, language)
  const problem = getProblem(createBooking.error, session, text)

  const problemMessage = problem && (
    <p role="alert" className="type-label text-destructive">
      {problem}
    </p>
  )
  const continueButton = (
    <AppButton
      disabled={!openSession || !doctor.canBookOnline}
      // Not "disabled" while waiting: that would take the keyboard focus away.
      aria-disabled={createBooking.isPending}
      onClick={handleContinue}
      className="w-full aria-disabled:cursor-wait aria-disabled:opacity-70"
    >
      {createBooking.isPending ? text.holding : text.continue}
    </AppButton>
  )
  const note = (
    <p className="type-caption text-muted-foreground md:text-center">
      {doctor.canBookOnline ? text.holdNote : text.upiNote}
    </p>
  )

  return (
    <PatientLayout
      section="home"
      actionBar={
        <div className="flex flex-col gap-2">
          {problemMessage}
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <div className="min-w-0 flex-[1_1_8rem]">
              <p className="type-label">
                {day}, {text.session[choice.type].toLowerCase()}
              </p>
              <p className="type-caption text-muted-foreground">{feeText}</p>
            </div>
            <div className="flex-[0_1_auto] min-[22rem]:min-w-32">
              {continueButton}
            </div>
          </div>
          {note}
        </div>
      }
    >
      {header}
      <main
        className={cn(
          columnsClass,
          "mx-auto max-w-300 px-4 pt-3 pb-6 md:px-6 md:pt-8 md:pb-16"
        )}
      >
        <div className="flex min-w-0 flex-col gap-6 md:rounded-xl md:border md:bg-card md:px-6 md:pt-4 md:pb-6">
          <DayPicker
            days={days}
            serverDate={serverDate}
            value={choice.date}
            text={text}
            onValueChange={handleDayChange}
          />
          <SessionPicker
            sessions={sessions}
            value={openSession?.type ?? null}
            text={text}
            onValueChange={(type) => choose({ date: choice.date, type })}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          {openSession && <NextToken session={openSession} text={text} />}
          <div className="hidden md:block">
            <BookingSummary
              title={text.yourBooking}
              doctorName={doctor.name}
              detail={`${doctor.clinic.name} · ${fee}`}
              rows={[
                {
                  label: text.date,
                  value: formatDate(choice.date, language),
                },
                {
                  label: text.sessionLabel,
                  value: session ? describeSession(session) : "–",
                },
                { label: text.fee, value: feeText },
              ]}
            >
              {problemMessage}
              {continueButton}
              {note}
            </BookingSummary>
          </div>
        </div>
      </main>
    </PatientLayout>
  )

  function describeSession({ type, start, end }: SessionAvailability) {
    const time = formatTimeRange(start, end, language, { withDayPart: false })
    return `${text.session[type]}, ${time}`
  }
}

type NextTokenProps = { session: SessionAvailability; text: BookingText }

function NextToken({ session, text }: NextTokenProps) {
  const language = useLanguageStore((state) => state.language)
  const { nextToken, estimatedAt } = session
  if (nextToken === null || estimatedAt === null) return null

  return (
    <TokenTicket
      title={text.yourToken}
      label={text.nextToken}
      token={nextToken}
    >
      <p className="type-heading">
        {text.about(formatClock(estimatedAt, language))}
      </p>
      <p className="type-caption text-muted-foreground">{text.estimateNote}</p>
    </TokenTicket>
  )
}

type ButtonLinkProps = { to: string; children: ReactNode }

function ButtonLink({ to, children }: ButtonLinkProps) {
  return (
    <Link to={to} className={cn(buttonVariants(), appButtonSizes.default)}>
      {children}
    </Link>
  )
}

function getFirstChoice(
  availability: DoctorAvailabilityResponse
): BookingChoice | null {
  const next = findNextOpenSession(availability)
  return next && { date: next.date, type: next.session.type }
}

/** Why "Continue" did not work, or cannot work now. */
function getProblem(
  error: Error | null,
  session: SessionAvailability | undefined,
  text: BookingText
): string | null {
  const code = error instanceof ApiError ? error.code : null
  if (code === "SEAT_FULL" || session?.status === "FULL") {
    return text.sessionFull
  }
  if (code === "SESSION_CLOSED" || (session && session.status !== "OPEN")) {
    return text.sessionClosed
  }
  if (code === "UPI_NOT_READY") return text.upiNote
  return error && text.holdFailed
}

/** A badly formed ID in the address gives VALIDATION. */
function isNotFound(error: Error | null) {
  return (
    error instanceof ApiError &&
    (error.code === "NOT_FOUND" || error.code === "VALIDATION")
  )
}

function isFromProfile(state: unknown) {
  return typeof state === "object" && state !== null && "fromProfile" in state
}
