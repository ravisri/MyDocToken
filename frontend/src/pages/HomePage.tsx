import { useRef, type ReactNode } from "react"
import type { Booking } from "@shared/bookings"
import { cn } from "cn"
import { Bell, ChevronRight, Hospital, House, Ticket } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"

import { useCurrentUser } from "@/api/auth"
import { useUpcomingBookings } from "@/api/bookings"
import { AreaSearchForm } from "@/components/app/AreaSearchForm"
import { LanguageButton } from "@/components/app/LanguageButton"
import { LogoutButton } from "@/components/app/LogoutButton"
import { NearYouToday } from "@/components/app/NearYouToday"
import { patientNavText } from "@/components/app/patient-nav-text"
import { PatientLayout } from "@/components/app/PatientLayout"
import {
  specializationIds,
  specializations,
} from "@/components/app/specializations"
import { PaymentToday } from "@/components/app/PaymentToday"
import { ThemeButton } from "@/components/app/ThemeButton"
import { TokenBird } from "@/components/app/TokenBird"
import { TokenToday } from "@/components/app/TokenToday"
import { Skeleton } from "@/components/ui/skeleton"
import { CLINIC_STATUS_PATH } from "@/lib/clinic-setup"
import { getDoctorListPath } from "@/lib/doctor-list-path"
import { isFailed } from "@/lib/is-failed"
import { findWorkplace } from "@/lib/staff-clinic"
import { homeText, type HomeText } from "@/pages/home-text"
import { useLanguageStore } from "@/stores/language-store"
import { useLocationStore } from "@/stores/location-store"

/** P1. The first page after sign-in. */
export function HomePage() {
  const language = useLanguageStore((state) => state.language)
  const text = homeText[language]
  const navigate = useNavigate()
  const bookingsQuery = useUpcomingBookings()
  const bookings = bookingsQuery.data?.bookings ?? []
  const [nextBooking, ...otherBookings] = bookings
  // Payments that did not give a token yet. This is the patient's way back to them.
  const payments = bookingsQuery.data?.payments.map((payment) => (
    <PaymentToday key={payment.id} booking={payment} />
  ))
  // Wait for the answer: the search box must not move while someone types in it.
  const isLoading = !bookingsQuery.data && !isFailed(bookingsQuery)
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null)

  // On phones the results are below the screen, so bring them into view.
  // Moving the focus there also helps people who use a keyboard or screen reader.
  function showResults() {
    resultsHeadingRef.current?.scrollIntoView()
    resultsHeadingRef.current?.focus({ preventScroll: true })
  }

  /** The form has already saved the place in the store. */
  function openDoctorList() {
    const { area, coordinates } = useLocationStore.getState()
    void navigate(getDoctorListPath({ area, coordinates }))
  }

  const searchForm = (
    <AreaSearchForm onChosen={openDoctorList} onLocated={showResults} />
  )

  return (
    <PatientLayout section="home">
      <main>
        {nextBooking ? (
          <TokenHero
            text={text}
            booking={nextBooking}
            otherBookings={otherBookings}
            payments={payments}
          />
        ) : (
          <Hero text={text}>
            <div className="flex flex-col gap-4">
              {payments}
              {isLoading ? <LoadingForm text={text} /> : searchForm}
            </div>
          </Hero>
        )}
        <div className="mx-auto flex max-w-300 flex-col gap-8 px-4 py-8 md:gap-12 md:px-6 md:pt-12 md:pb-16">
          <WorkLink text={text} />
          {nextBooking && (
            <section className="md:max-w-180">
              <h2 className="mb-3 type-heading">{text.anotherDoctor}</h2>
              <div className="rounded-xl border">{searchForm}</div>
            </section>
          )}
          <SpecializationGrid text={text} />
          <NearYouToday
            text={text}
            headingRef={resultsHeadingRef}
            onChosen={showResults}
          />
          <HowItWorks text={text} />
          <AddClinicLink />
        </div>
      </main>
    </PatientLayout>
  )
}

type HeroProps = {
  text: HomeText
  /** The search form. */
  children: ReactNode
}

/**
 * Coloured top area with the search form.
 * Phone: the form overlaps the bottom edge of the colour.
 * Desktop: "contents" removes the inner boxes, so text, form and bird share one grid.
 */
function Hero({ text, children }: HeroProps) {
  return (
    <div className="text-feather-foreground md:bg-feather">
      <div className="mx-auto max-w-300 md:grid md:grid-cols-[minmax(0,45rem)_auto] md:justify-between md:gap-x-12 md:px-6 md:pt-10">
        <div className="rounded-b-xl bg-feather px-4 pt-3 pb-22 md:contents">
          <HomePhoneHeader />
          <div className="mt-4 flex items-end justify-between md:contents">
            <div className="min-w-0 flex-1 pb-5 md:self-end md:pb-6">
              <h1 className="type-title">{text.title}</h1>
              <p className="mt-1 type-body">{text.subtitle}</p>
            </div>
            <TokenBird className="-mr-2.5 w-37 shrink-0 md:col-start-2 md:row-span-2 md:row-start-1 md:mr-0 md:w-55 md:self-end lg:w-75" />
          </div>
        </div>
        <div className="relative -mt-22 px-4 md:mt-0 md:px-0 md:pb-16">
          {children}
        </div>
      </div>
    </div>
  )
}

type TokenHeroProps = {
  text: HomeText
  booking: Booking
  otherBookings: Booking[]
  /** Cards above the token. */
  payments: ReactNode
}

/** The same coloured area for a patient who has a token. The bird shows only on desktop. */
function TokenHero({ text, booking, otherBookings, payments }: TokenHeroProps) {
  const isToday = booking.session.date === booking.serverDate

  return (
    <div className="rounded-b-xl bg-feather text-feather-foreground md:rounded-none">
      <div className="mx-auto max-w-300 px-4 pt-3 pb-6 md:grid md:grid-cols-[minmax(0,45rem)_auto] md:justify-between md:gap-x-12 md:px-6 md:pt-10 md:pb-0">
        <HomePhoneHeader />
        <div className="mt-4 flex flex-col gap-4 md:mt-0 md:pb-16">
          {payments}
          <h1 className="type-title">
            {isToday ? text.tokenToday : text.nextVisit}
          </h1>
          <TokenToday
            booking={booking}
            otherBookings={otherBookings}
            text={text}
          />
        </div>
        <TokenBird className="hidden md:block md:w-55 md:self-end lg:w-75" />
      </div>
    </div>
  )
}

/** App name and buttons. Phones only: on desktop, PatientLayout shows the top menu. */
function HomePhoneHeader() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 md:hidden">
      <p className="type-heading">MyDocToken</p>
      <div className="ml-auto flex items-center gap-1">
        <LanguageButton className="border-transparent px-2 max-sm:[&>svg]:hidden" />
        <ThemeButton className="border-transparent" />
        <LogoutButton className="border-transparent" />
      </div>
    </div>
  )
}

/** Grey box as tall as the search form. */
function LoadingForm({ text }: { text: HomeText }) {
  return (
    <>
      <p role="status" className="sr-only">
        {text.loading}
      </p>
      <Skeleton aria-hidden className="h-45 rounded-xl lg:h-42" />
    </>
  )
}

function SpecializationGrid({ text }: { text: HomeText }) {
  const language = useLanguageStore((state) => state.language)
  const { area, coordinates } = useLocationStore()

  return (
    <section>
      <h2 className="mb-4 type-heading">{text.specializationsTitle}</h2>
      <ul className="grid grid-cols-4 gap-x-2 gap-y-4 md:grid-cols-8">
        {specializationIds.map((id) => {
          const { icon: Icon, colorClass, name } = specializations[id]
          return (
            <li key={id}>
              <Link
                to={getDoctorListPath({ area, coordinates, spec: id })}
                className="flex flex-col items-center gap-2 rounded-lg text-center type-caption hover:text-primary"
              >
                <span
                  className={cn(
                    "flex size-16 items-center justify-center rounded-full",
                    colorClass
                  )}
                >
                  <Icon className="size-6" aria-hidden />
                </span>
                {name[language]}
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function HowItWorks({ text }: { text: HomeText }) {
  const steps = [
    { icon: Ticket, title: text.stepBook, detail: text.stepBookDetail },
    { icon: House, title: text.stepWait, detail: text.stepWaitDetail },
    { icon: Bell, title: text.stepCome, detail: text.stepComeDetail },
  ]

  return (
    <section className="rounded-xl bg-sidebar px-4 py-6 text-sidebar-foreground md:p-8">
      <h2 className="mb-4 type-heading text-sidebar-accent-foreground">
        {text.stepsTitle}
      </h2>
      <ol className="grid gap-4 md:grid-cols-3 md:gap-8">
        {steps.map(({ icon: Icon, title, detail }, index) => (
          <li key={title} className="flex items-center gap-3">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
              <Icon className="size-5" aria-hidden />
            </span>
            <div>
              <p className="type-label text-sidebar-accent-foreground">
                {index + 1}. {title}
              </p>
              <p className="type-caption">{detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** For people who work at a clinic, and our admins. Everyone else does not see it. */
function WorkLink({ text }: { text: HomeText }) {
  const { data: user } = useCurrentUser()
  const workplace = findWorkplace(user)
  if (!workplace) return null

  return (
    <Link
      to={workplace.path}
      className="flex items-center gap-3 rounded-xl border bg-card p-4 text-card-foreground hover:border-primary md:max-w-180"
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
        <Hospital className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block type-label">{text[workplace.kind]}</span>
        <span className="block type-caption wrap-break-word text-muted-foreground">
          {workplace.clinic?.name ?? text.superAdmin}
        </span>
      </span>
      <ChevronRight className="size-5 shrink-0" aria-hidden />
    </Link>
  )
}

/** Phone only. On desktop the footer has this link. */
function AddClinicLink() {
  const language = useLanguageStore((state) => state.language)

  return (
    <Link
      to={CLINIC_STATUS_PATH}
      className="inline-flex min-h-(--control) items-center gap-1 self-center type-label text-primary hover:text-foreground md:hidden"
    >
      <Hospital className="size-5 shrink-0" aria-hidden />
      {patientNavText[language].addClinic}
    </Link>
  )
}
