import type { ReactNode, Ref } from "react"
import type { Area } from "@shared/doctors"
import { cn } from "cn"
import { ChevronRight } from "lucide-react"
import { Link } from "react-router-dom"

import { useAreas, useDoctorsToday } from "@/api/doctors"
import { AppButton, appButtonSizes } from "@/components/app/AppButton"
import { DoctorCard } from "@/components/app/DoctorCard"
import { LoadingCards } from "@/components/app/LoadingCards"
import { MessageCard } from "@/components/app/MessageCard"
import { buttonVariants } from "@/components/ui/button"
import { getDoctorListPath } from "@/lib/doctor-list-path"
import { isFailed } from "@/lib/is-failed"
import { isSameArea } from "@/lib/is-same-area"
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
    if (isLoading) return <LoadingCards className={gridClass} />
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
            to={getDoctorListPath({ area, coordinates })}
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
