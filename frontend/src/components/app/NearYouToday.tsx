import type { ReactNode, Ref } from "react"
import type { Area } from "@shared/doctors"
import type { UseQueryResult } from "@tanstack/react-query"
import { cn } from "cn"
import { ChevronRight, Hospital } from "lucide-react"
import { Link } from "react-router-dom"

import { useAreas, useDoctorsToday } from "@/api/doctors"
import { AppButton, appButtonSizes } from "@/components/app/AppButton"
import { DoctorCard } from "@/components/app/DoctorCard"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getDoctorListPath } from "@/lib/doctor-list-path"
import type { HomeText } from "@/pages/home-text"
import { useLocationStore } from "@/stores/location-store"

const MAX_CARDS = 3
const gridClass = "grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3"

type NearYouTodayProps = {
  text: HomeText
  headingRef: Ref<HTMLHeadingElement>
  /** Runs after the patient picks an area button, or tries again. */
  onChosen: () => void
}

/** Doctors for the chosen place, or buttons to choose one. */
export function NearYouToday({
  text,
  headingRef,
  onChosen,
}: NearYouTodayProps) {
  const { area, coordinates, setArea } = useLocationStore()
  const hasPlace = area !== null || coordinates !== null
  const doctorsQuery = useDoctorsToday({ area, coordinates, limit: MAX_CARDS })
  const areasQuery = useAreas()

  const doctors = hasPlace ? doctorsQuery.data?.doctors : undefined
  const areas = areasQuery.data?.areas
  const hasDoctors = doctors !== undefined && doctors.length > 0

  // The areas matter only when there are no doctor cards to show.
  const needsAreas = !hasPlace || doctors?.length === 0
  const neededQueries = [
    ...(hasPlace ? [doctorsQuery] : []),
    ...(needsAreas ? [areasQuery] : []),
  ]
  const hasFailed = neededQueries.some(isFailed)
  const isLoading =
    !hasFailed && neededQueries.some((query) => query.data === undefined)

  function chooseArea(newArea: string) {
    setArea(newArea)
    onChosen()
  }

  function renderContent(): ReactNode {
    if (hasFailed) {
      return (
        <MessageCard title={text.loadFailed} detail={text.loadFailedDetail}>
          <AppButton
            onClick={() => {
              for (const query of neededQueries) {
                if (isFailed(query)) void query.refetch()
              }
              // This button is about to disappear, so move the focus to the heading.
              onChosen()
            }}
          >
            {text.tryAgain}
          </AppButton>
        </MessageCard>
      )
    }
    if (isLoading) return <LoadingCards />
    if (hasDoctors) {
      return (
        <ul className={gridClass}>
          {doctors.map((doctor) => (
            <li key={doctor.id} className="min-w-0">
              <DoctorCard
                doctor={doctor}
                serverDate={doctorsQuery.data?.serverDate ?? ""}
              />
            </li>
          ))}
        </ul>
      )
    }
    return (
      <NoDoctors
        text={text}
        area={area}
        hasPlace={hasPlace}
        areas={areas ?? []}
        onChooseArea={chooseArea}
      />
    )
  }

  return (
    <section>
      <div className="mb-1 flex min-h-(--control) items-center justify-between gap-2">
        <h2 ref={headingRef} tabIndex={-1} className="type-heading">
          {hasPlace ? text.nearTitle : text.areasTitle}
        </h2>
        {hasDoctors && (
          <Link
            to={getDoctorListPath({ area })}
            className="inline-flex min-h-(--control) shrink-0 items-center gap-1 type-label text-primary hover:text-foreground"
          >
            {text.seeAll}
            <ChevronRight className="size-5" aria-hidden />
          </Link>
        )}
      </div>
      <p role="status" className="sr-only">
        {isLoading && text.loading}
        {hasDoctors && text.doctorsFound(doctors.length)}
      </p>
      {renderContent()}
    </section>
  )
}

/** Nothing to show: the request failed, or the phone is offline. */
function isFailed(query: UseQueryResult) {
  return query.data === undefined && (query.isError || query.isPaused)
}

type NoDoctorsProps = {
  text: HomeText
  area: string | null
  hasPlace: boolean
  areas: Area[]
  onChooseArea: (area: string) => void
}

function NoDoctors({
  text,
  area,
  hasPlace,
  areas,
  onChooseArea,
}: NoDoctorsProps) {
  const [busiestArea] = areas
  if (!busiestArea) return <MessageCard title={text.noClinicsAnywhere} />

  const areaButtons = <AreaButtons areas={areas} onChooseArea={onChooseArea} />
  if (!hasPlace) return areaButtons

  if (area === null) {
    return (
      <MessageCard title={text.noneNearby} detail={text.noneNearbyDetail}>
        {areaButtons}
      </MessageCard>
    )
  }

  if (areas.some((item) => isSameArea(item, area))) {
    return (
      <MessageCard title={text.noneToday(area)} detail={text.noneTodayDetail}>
        <Link
          to={getDoctorListPath({ area })}
          className={cn(
            buttonVariants({ variant: "secondary" }),
            appButtonSizes.default
          )}
        >
          {text.seeAll}
        </Link>
      </MessageCard>
    )
  }

  return (
    <MessageCard
      title={text.noClinics(area)}
      detail={text.noClinicsDetail(busiestArea.name)}
    >
      <AppButton
        variant="secondary"
        onClick={() => onChooseArea(busiestArea.name)}
        className="h-auto min-h-(--control) py-2 whitespace-normal"
      >
        {text.seeDoctorsIn(busiestArea.name)}
      </AppButton>
    </MessageCard>
  )
}

/** The API accepts "Hanamkonda" and "Hanamkonda, Warangal", so this does too. */
function isSameArea({ name, city }: Area, typed: string) {
  const value = typed.toLowerCase()
  return (
    value === name.toLowerCase() || value === `${name}, ${city}`.toLowerCase()
  )
}

type AreaButtonsProps = {
  areas: Area[]
  onChooseArea: (area: string) => void
}

function AreaButtons({ areas, onChooseArea }: AreaButtonsProps) {
  return (
    <ul className="flex flex-wrap gap-2">
      {areas.map(({ name, city }) => (
        <li key={`${name}, ${city}`}>
          <AppButton
            variant="outline"
            onClick={() => onChooseArea(`${name}, ${city}`)}
            className="border-input bg-card hover:bg-accent dark:bg-card dark:hover:bg-accent"
          >
            {name}
          </AppButton>
        </li>
      ))}
    </ul>
  )
}

type MessageCardProps = {
  title: string
  detail?: string
  children?: ReactNode
}

function MessageCard({ title, detail, children }: MessageCardProps) {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-3 rounded-xl border bg-card px-4 py-6 text-center"
    >
      <span className="flex size-16 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
        <Hospital className="size-7" aria-hidden />
      </span>
      <h3 className="type-heading wrap-anywhere">{title}</h3>
      {detail && <p className="type-body">{detail}</p>}
      {children}
    </div>
  )
}

function LoadingCards() {
  return (
    <div aria-hidden className={gridClass}>
      <Skeleton className="h-44 rounded-xl" />
      <Skeleton className="h-44 rounded-xl" />
      <Skeleton className="hidden h-44 rounded-xl lg:block" />
    </div>
  )
}
