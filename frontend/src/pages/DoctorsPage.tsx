import { useEffect, useRef, useState, type ReactNode, type Ref } from "react"
import type {
  Area,
  DoctorCard as Doctor,
  DoctorListResponse,
  DoctorSort,
} from "@shared/doctors"
import { ArrowLeft, MapPin } from "lucide-react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"

import { DOCTORS_PER_PAGE, useAreas, useDoctorList } from "@/api/doctors"
import { AppButton } from "@/components/app/AppButton"
import { AppSelect } from "@/components/app/AppSelect"
import { AppSwitch } from "@/components/app/AppSwitch"
import { AreaSearchForm } from "@/components/app/AreaSearchForm"
import { DoctorCard } from "@/components/app/DoctorCard"
import { LanguageButton } from "@/components/app/LanguageButton"
import { LoadingCards } from "@/components/app/LoadingCards"
import { MessageCard } from "@/components/app/MessageCard"
import { PatientLayout } from "@/components/app/PatientLayout"
import { SpecializationFilter } from "@/components/app/SpecializationFilter"
import {
  getDoctorListPath,
  MAX_PAGES,
  readDoctorFilters,
  type DoctorFilters,
} from "@/lib/doctor-list-path"
import { isFailed } from "@/lib/is-failed"
import { isSameArea } from "@/lib/is-same-area"
import { doctorsText, type DoctorsText } from "@/pages/doctors-text"
import { useLanguageStore } from "@/stores/language-store"
import { useLocationStore } from "@/stores/location-store"

const gridClass =
  "grid grid-cols-[repeat(auto-fill,minmax(min(21.25rem,100%),1fr))] gap-3 md:gap-4"

/** P2. The list of doctors. Every filter lives in the URL, so refresh and Back keep them. */
export function DoctorsPage() {
  const language = useLanguageStore((state) => state.language)
  const text = doctorsText[language]
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const filters = readDoctorFilters(searchParams)
  const { setArea, setCoordinates } = useLocationStore()

  const titleRef = useRef<HTMLHeadingElement>(null)
  const [isChangingPlace, setIsChangingPlace] = useState(false)

  const { firstPage, morePages } = useDoctorList(filters)
  const { data: areaList } = useAreas()
  // Placeholder data belongs to the previous filters. Use it only for the counts and area name.
  const answer = firstPage.isPlaceholderData ? undefined : firstPage.data
  const hasPlace = filters.area !== null || filters.coordinates !== null

  function changeFilters(changes: Partial<DoctorFilters>) {
    // A changed filter starts again at page 1, unless the change is the page itself.
    void navigate(getDoctorListPath({ ...filters, page: 1, ...changes }), {
      // Back should leave the list, not undo filters one by one.
      replace: true,
      preventScrollReset: true,
      // Without this, the chosen option shows its old value for a moment.
      flushSync: true,
    })
  }

  function openPlaceForm() {
    // The form starts from the store. A shared link can hold another place.
    if (filters.area) setArea(filters.area)
    else if (filters.coordinates) setCoordinates(filters.coordinates)
    setIsChangingPlace(true)
  }

  function closePlaceForm() {
    setIsChangingPlace(false)
    titleRef.current?.focus()
  }

  /** The form has saved the new place in the store. Copy it to the URL. */
  function usePlaceFromStore() {
    const { area, coordinates } = useLocationStore.getState()
    changeFilters({ area, coordinates })
    closePlaceForm()
  }

  function renderResults(): ReactNode {
    if (isFailed(firstPage)) {
      return (
        <MessageCard title={text.loadFailed} detail={text.loadFailedDetail}>
          <AppButton
            onClick={() => {
              void firstPage.refetch()
              // This button is about to disappear, so move the focus to the title.
              titleRef.current?.focus()
            }}
          >
            {text.tryAgain}
          </AppButton>
        </MessageCard>
      )
    }
    if (!answer) return <LoadingCards className={gridClass} />
    if (answer.total === 0) {
      return (
        <NoDoctors
          text={text}
          filters={filters}
          onChangePlace={openPlaceForm}
          onChangeFilters={(changes) => {
            changeFilters(changes)
            titleRef.current?.focus()
          }}
        />
      )
    }
    return (
      <DoctorResults
        // A new list starts fresh, so an old "Show more" cannot move the focus.
        key={getDoctorListPath({ ...filters, page: 1 })}
        text={text}
        firstPage={answer}
        morePages={morePages.map(({ data }) => data)}
        hasMoreFailed={morePages.some(isFailed)}
        onShowMore={() => changeFilters({ page: filters.page + 1 })}
        onRetry={() => {
          for (const query of morePages) {
            if (isFailed(query)) void query.refetch()
          }
        }}
      />
    )
  }

  return (
    <PatientLayout section="home">
      <div className="rounded-b-xl bg-feather text-feather-foreground md:rounded-none">
        <div className="mx-auto max-w-300 px-4 pt-3 pb-5 md:flex md:flex-wrap md:items-center md:justify-between md:gap-x-8 md:gap-y-4 md:px-6 md:py-8">
          <PhoneHeader text={text} />
          <h1
            ref={titleRef}
            tabIndex={-1}
            className="mt-4 mb-2 type-title md:my-0"
          >
            {getTitle(text, hasPlace, answer?.total)}
          </h1>
          {isChangingPlace ? (
            <PlaceForm
              cancelLabel={text.cancel}
              onChosen={usePlaceFromStore}
              onCancel={closePlaceForm}
            />
          ) : (
            <PlaceBox
              text={text}
              place={getPlaceLabel(
                text,
                filters,
                areaList?.areas ?? [],
                firstPage.data?.nearestArea
              )}
              onChange={openPlaceForm}
            />
          )}
        </div>
      </div>

      <main className="mx-auto grid max-w-300 gap-4 px-4 pt-5 pb-6 md:px-6 md:py-8 lg:grid-cols-[17.5rem_minmax(0,1fr)] lg:items-start lg:gap-8 lg:pb-16">
        <SpecializationFilter
          title={text.typeOfDoctor}
          allLabel={text.allTypes}
          value={filters.spec}
          counts={firstPage.data?.specializationCounts}
          onValueChange={(spec) => changeFilters({ spec })}
        />
        <section className="min-w-0">
          <h2 className="sr-only">{text.results}</h2>
          <ListControls
            text={text}
            filters={filters}
            onChangeFilters={changeFilters}
          />
          <p role="status" className="sr-only">
            {!answer && !isFailed(firstPage) && text.loading}
            {answer && answer.total > 0 && text.titleAll(answer.total)}
          </p>
          {renderResults()}
        </section>
      </main>
    </PatientLayout>
  )
}

function getTitle(
  text: DoctorsText,
  hasPlace: boolean,
  total: number | undefined
) {
  if (!total) return text.title
  return hasPlace ? text.titleNear(total) : text.titleAll(total)
}

/** What the place box says, such as "Hanamkonda, Warangal". */
function getPlaceLabel(
  text: DoctorsText,
  { area, coordinates }: DoctorFilters,
  knownAreas: Area[],
  nearestArea: DoctorListResponse["nearestArea"] | undefined
) {
  if (area) {
    // Add the city to a typed area, unless several cities have an area with that name.
    const [match, ...others] = knownAreas.filter((item) =>
      isSameArea(item, area)
    )
    return match && others.length === 0 ? `${match.name}, ${match.city}` : area
  }
  if (!coordinates) return text.allAreas
  return nearestArea
    ? text.near(`${nearestArea.name}, ${nearestArea.city}`)
    : text.yourLocation
}

/** On desktop, PatientLayout shows the top menu instead. */
function PhoneHeader({ text }: { text: DoctorsText }) {
  return (
    <header className="flex items-center gap-3 md:hidden">
      <Link
        to="/"
        aria-label={text.backToHome}
        className="flex size-(--control) shrink-0 items-center justify-center rounded-full bg-card text-card-foreground hover:bg-accent"
      >
        <ArrowLeft className="size-5" aria-hidden />
      </Link>
      <p className="grow type-heading">MyDocToken</p>
      <LanguageButton className="border-transparent px-4 max-[22rem]:[&>svg]:hidden" />
    </header>
  )
}

type PlaceBoxProps = {
  text: DoctorsText
  place: string
  onChange: () => void
}

function PlaceBox({ text, place, onChange }: PlaceBoxProps) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-card pr-1 pl-4 text-card-foreground md:w-110">
      <MapPin className="size-5 shrink-0 text-primary" aria-hidden />
      <p className="min-w-0 grow py-2 type-body wrap-anywhere">{place}</p>
      <AppButton
        variant="ghost"
        onClick={onChange}
        className="px-3 text-primary hover:text-foreground"
      >
        {text.change}
      </AppButton>
    </div>
  )
}

type PlaceFormProps = {
  cancelLabel: string
  onChosen: () => void
  onCancel: () => void
}

/** Home's area form, opened in place of the box above. */
function PlaceForm({ cancelLabel, onChosen, onCancel }: PlaceFormProps) {
  const formRef = useRef<HTMLDivElement>(null)

  // The "Change" button has gone, so continue from the area box.
  useEffect(() => {
    formRef.current?.querySelector("input")?.focus()
  }, [])

  return (
    <div ref={formRef} className="md:w-full">
      <AreaSearchForm onChosen={onChosen} />
      <AppButton
        variant="ghost"
        onClick={onCancel}
        className="mt-2 text-feather-foreground hover:bg-card hover:text-card-foreground"
      >
        {cancelLabel}
      </AppButton>
    </div>
  )
}

type ListControlsProps = {
  text: DoctorsText
  filters: DoctorFilters
  onChangeFilters: (changes: Partial<DoctorFilters>) => void
}

function ListControls({ text, filters, onChangeFilters }: ListControlsProps) {
  const sortOptions: { value: DoctorSort; label: string }[] = [
    {
      value: "nearest",
      // Distance is known only with a location. Without one, the API sorts by name.
      label: filters.coordinates ? text.sortNearest : text.sortName,
    },
    { value: "fee", label: text.sortFee },
    { value: "tokens", label: text.sortTokens },
  ]

  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 md:justify-between md:gap-x-6">
      {/* First for the keyboard, as on desktop. The phone design shows it second. */}
      <AppSwitch
        label={text.tokensToday}
        checked={filters.onlyToday}
        onCheckedChange={(onlyToday) => onChangeFilters({ onlyToday })}
        className="order-last md:order-none"
      />
      <div className="flex min-w-36 flex-1 items-center gap-3 md:flex-none">
        <label htmlFor="sort" className="sr-only type-label md:not-sr-only">
          {text.sortBy}
        </label>
        <AppSelect
          id="sort"
          value={filters.sort}
          options={sortOptions}
          onValueChange={(sort) => onChangeFilters({ sort })}
          className="w-full md:w-50"
        />
      </div>
    </div>
  )
}

type DoctorResultsProps = {
  text: DoctorsText
  firstPage: DoctorListResponse
  /** Pages 2 and up. undefined while a page loads. */
  morePages: (DoctorListResponse | undefined)[]
  hasMoreFailed: boolean
  onShowMore: () => void
  onRetry: () => void
}

function DoctorResults({
  text,
  firstPage,
  morePages,
  hasMoreFailed,
  onShowMore,
  onRetry,
}: DoctorResultsProps) {
  const listRef: Ref<HTMLUListElement> = useRef(null)
  /** Position of the first new card, while "Show more" loads. */
  const nextCardIndex = useRef<number>(null)

  const doctors = joinPages(firstPage, morePages)
  const isLoadingMore = !hasMoreFailed && morePages.includes(undefined)
  const pageCount = morePages.length + 1
  const hasMore =
    pageCount < MAX_PAGES && pageCount * DOCTORS_PER_PAGE < firstPage.total

  // After "Show more", continue from the first new card.
  useEffect(() => {
    const index = nextCardIndex.current
    if (index === null || doctors.length <= index) return
    nextCardIndex.current = null
    listRef.current?.children[index]?.querySelector("a")?.focus()
  }, [doctors.length])

  function handleClick() {
    nextCardIndex.current = doctors.length
    if (hasMoreFailed) onRetry()
    else onShowMore()
  }

  return (
    <>
      <ul ref={listRef} className={gridClass}>
        {doctors.map((doctor) => (
          <li key={doctor.id} className="min-w-0">
            <DoctorCard
              doctor={doctor}
              serverDate={firstPage.serverDate}
              showClinic
            />
          </li>
        ))}
      </ul>
      {(hasMore || isLoadingMore || hasMoreFailed) && (
        <div className="mt-4 flex flex-col items-center gap-2">
          <p role="status" className="type-body empty:hidden">
            {hasMoreFailed && text.showMoreFailed}
          </p>
          <AppButton
            variant="secondary"
            disabled={isLoadingMore}
            // Keeps the keyboard focus here while the next page loads.
            focusableWhenDisabled
            onClick={handleClick}
            className="w-full md:w-auto md:min-w-50"
          >
            {hasMoreFailed
              ? text.tryAgain
              : isLoadingMore
                ? text.loading
                : text.showMore}
          </AppButton>
        </div>
      )}
    </>
  )
}

/** One list from several pages. Stops at the first page still loading, to keep the order. */
function joinPages(
  firstPage: DoctorListResponse,
  morePages: (DoctorListResponse | undefined)[]
): Doctor[] {
  // A doctor can move to another page between two requests. The Map shows them once.
  const doctors = new Map<string, Doctor>()
  for (const page of [firstPage, ...morePages]) {
    if (!page) break
    for (const doctor of page.doctors) doctors.set(doctor.id, doctor)
  }
  return [...doctors.values()]
}

type NoDoctorsProps = {
  text: DoctorsText
  filters: DoctorFilters
  onChangePlace: () => void
  onChangeFilters: (changes: Partial<DoctorFilters>) => void
}

function NoDoctors({
  text,
  filters,
  onChangePlace,
  onChangeFilters,
}: NoDoctorsProps) {
  const { area, coordinates, spec, onlyToday } = filters

  if (spec || onlyToday) {
    return (
      <MessageCard title={text.noMatch} detail={text.noMatchDetail}>
        <AppButton
          onClick={() => onChangeFilters({ spec: null, onlyToday: false })}
        >
          {text.clearFilters}
        </AppButton>
      </MessageCard>
    )
  }

  if (!area && !coordinates) {
    return <MessageCard title={text.noClinicsAnywhere} />
  }

  return (
    <MessageCard
      title={area ? text.noClinics(area) : text.noneNearby}
      detail={text.noPlaceDetail}
    >
      <div className="flex flex-wrap justify-center gap-2">
        <AppButton onClick={onChangePlace}>{text.changeArea}</AppButton>
        <AppButton
          variant="secondary"
          onClick={() => onChangeFilters({ area: null, coordinates: null })}
        >
          {text.seeAllAreas}
        </AppButton>
      </div>
    </MessageCard>
  )
}
