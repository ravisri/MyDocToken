import { useId, useState, type FormEvent } from "react"
import { LocateFixed, MapPin, MapPinOff, Search } from "lucide-react"

import { useAreas } from "@/api/doctors"
import { areaSearchText } from "@/components/app/area-search-text"
import { AppAutocomplete } from "@/components/app/AppAutocomplete"
import { AppButton } from "@/components/app/AppButton"
import { getPosition, type PositionProblem } from "@/lib/get-position"
import { useLanguageStore } from "@/stores/language-store"
import { useLocationStore } from "@/stores/location-store"

type AreaSearchFormProps = {
  /** Runs after "See doctors". */
  onChosen: () => void
  /** Runs after "Use my location". Leave it out to do the same as onChosen. */
  onLocated?: () => void
}

/** Saves the chosen place in the location store. It does not load doctors itself. */
export function AreaSearchForm({
  onChosen,
  onLocated = onChosen,
}: AreaSearchFormProps) {
  const language = useLanguageStore((state) => state.language)
  const text = areaSearchText[language]
  const fieldId = useId()
  const { area, coordinates, setArea, setCoordinates } = useLocationStore()
  const { data: areaList } = useAreas()
  const suggestions = (areaList?.areas ?? []).map(({ name, city }) => ({
    value: `${name}, ${city}`,
    label: name,
    detail: city,
  }))

  const [typedArea, setTypedArea] = useState(area ?? "")
  const [isAreaMissing, setIsAreaMissing] = useState(false)
  const [isLocating, setIsLocating] = useState(false)
  const [problem, setProblem] = useState<PositionProblem>()

  // Another part of the page can change the area too. Show the new one in the box.
  const [shownArea, setShownArea] = useState(area)
  if (area !== shownArea) {
    setShownArea(area)
    setTypedArea(area ?? "")
    setIsAreaMissing(false)
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setProblem(undefined)

    const newArea = typedArea.trim()
    if (newArea) {
      setArea(newArea)
      onChosen()
    } else if (coordinates) {
      onChosen()
    } else {
      setIsAreaMissing(true)
      document.getElementById(fieldId)?.focus()
    }
  }

  async function handleUseLocation() {
    setProblem(undefined)
    setIsAreaMissing(false)
    setIsLocating(true)
    const choiceBefore = useLocationStore.getState()
    const position = await getPosition()
    setIsLocating(false)

    // The patient picked an area while waiting. Keep that choice.
    if (useLocationStore.getState() !== choiceBefore) return

    if (position.ok) {
      setCoordinates(position.coordinates)
      setTypedArea("")
      onLocated()
    } else {
      setProblem(position.problem)
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="rounded-xl bg-card px-4 pt-2 pb-4 text-card-foreground md:px-6 md:pt-3 md:pb-6 lg:pt-6 lg:pb-3"
    >
      {/* Always on the page, so screen readers notice when the message appears. */}
      <div role="status" className="empty:hidden">
        {problem && (
          <p className="mt-2 mb-3 flex gap-2 rounded-lg bg-warning-soft p-3 type-body text-warning-soft-foreground lg:mt-0 lg:mb-4">
            <MapPinOff className="mt-1 size-5 shrink-0" aria-hidden />
            {text.positionProblems[problem]}
          </p>
        )}
      </div>

      {/*
       * Phone: the location button sits beside the label, above a full-width box.
       * Desktop: it moves under the box, and "See doctors" sits beside the box.
       */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3">
        <label htmlFor={fieldId} className="self-center type-label lg:mb-2">
          {text.areaLabel}
        </label>

        <div className="col-span-2 row-start-2 lg:col-span-1">
          <AppAutocomplete
            id={fieldId}
            icon={MapPin}
            suggestions={suggestions}
            value={typedArea}
            onValueChange={(newValue) => {
              setTypedArea(newValue)
              setIsAreaMissing(false)
            }}
            placeholder={
              coordinates ? text.usingLocation : text.areaPlaceholder
            }
            maxLength={100}
            autoComplete="off"
            enterKeyHint="search"
            aria-invalid={isAreaMissing}
            aria-describedby={isAreaMissing ? `${fieldId}-error` : undefined}
          />
          {isAreaMissing && (
            <p
              id={`${fieldId}-error`}
              className="mt-2 type-caption text-destructive"
            >
              {text.areaMissing}
            </p>
          )}
        </div>

        <AppButton
          type="button"
          variant="ghost"
          onClick={() => void handleUseLocation()}
          disabled={isLocating}
          className="col-start-2 row-start-1 -mr-2 px-2 text-primary hover:text-foreground disabled:bg-transparent lg:col-start-1 lg:row-start-3 lg:mt-1 lg:mr-0 lg:-ml-2 lg:justify-self-start"
        >
          <LocateFixed className="size-5" aria-hidden />
          {isLocating ? text.locating : text.useLocation}
        </AppButton>

        <AppButton
          type="submit"
          className="col-span-2 row-start-3 mt-3 lg:col-span-1 lg:col-start-2 lg:row-start-2 lg:mt-0 lg:min-w-55"
        >
          <Search className="size-5" aria-hidden />
          {text.seeDoctors}
        </AppButton>
      </div>
    </form>
  )
}
