import { useEffect, useRef, useState } from "react"
import type { ClinicDraft } from "@shared/clinic-draft"
import { cn } from "cn"
import { CircleCheck, LocateFixed, MapPinOff } from "lucide-react"

import { AppButton } from "@/components/app/AppButton"
import { DirectionsLink } from "@/components/app/DirectionsLink"
import { getPosition, type PositionProblem } from "@/lib/get-position"
import type { StartClinicText } from "@/pages/start-clinic-text"

type ClinicLocationProps = {
  location: ClinicDraft["location"]
  text: StartClinicText
  onLocationChange: (location: ClinicDraft["location"]) => void
}

/** Where the clinic is, taken from the owner's phone while they are there. */
export function ClinicLocation({
  location,
  text,
  onLocationChange,
}: ClinicLocationProps) {
  const [isLocating, setIsLocating] = useState(false)
  const [problem, setProblem] = useState<PositionProblem>()
  const groupRef = useRef<HTMLDivElement>(null)

  // Finding the place takes up to 20 seconds. The form can be saved and closed before that.
  const isOpen = useRef(false)
  useEffect(() => {
    isOpen.current = true
    return () => {
      isOpen.current = false
    }
  }, [])

  async function locate() {
    if (isLocating) return
    setProblem(undefined)
    setIsLocating(true)
    const position = await getPosition({ isExact: true })
    if (!isOpen.current) return
    setIsLocating(false)
    if (!position.ok) {
      setProblem(position.problem)
      return
    }
    const { lat, lng } = position.coordinates
    change({ latitude: lat, longitude: lng })
  }

  function change(next: ClinicDraft["location"]) {
    // The button that was pressed goes away, so keep the keyboard focus in this part.
    if (groupRef.current?.contains(document.activeElement)) {
      groupRef.current.focus()
    }
    onLocationChange(next)
  }

  const locateButton = (
    <AppButton
      type="button"
      variant={location ? "outline" : "secondary"}
      // Not "disabled" while waiting: that would take the keyboard focus away.
      aria-disabled={isLocating}
      onClick={() => void locate()}
      className={cn(
        "w-full min-w-0 flex-1 aria-disabled:cursor-wait aria-disabled:opacity-70",
        location &&
          "border-input bg-card hover:bg-accent dark:bg-card dark:hover:bg-accent"
      )}
    >
      <LocateFixed className="size-5" aria-hidden />
      {isLocating
        ? text.locating
        : location
          ? text.findAgain
          : text.useLocation}
    </AppButton>
  )

  return (
    <div
      ref={groupRef}
      role="group"
      aria-label={text.location}
      tabIndex={-1}
      className="flex flex-col gap-3 outline-none"
    >
      {/* Always on the page, so screen readers notice when the words change. */}
      <div role="status" className="empty:hidden">
        {problem && (
          <p className="flex gap-2 rounded-lg bg-warning-soft p-3 type-body text-warning-soft-foreground">
            <MapPinOff className="mt-1 size-5 shrink-0" aria-hidden />
            {text.positionProblems[problem]}
          </p>
        )}
        {location && !problem && (
          <div className="overflow-hidden rounded-lg border">
            <MapDrawing />
            <div className="border-t px-4 py-3">
              <p className="flex items-center gap-2 type-label">
                <CircleCheck
                  className="size-5 shrink-0 text-success"
                  aria-hidden
                />
                {text.locationAdded}
              </p>
              <p className="type-caption">{text.checkPin}</p>
            </div>
          </div>
        )}
      </div>
      {location ? (
        <>
          <DirectionsLink
            clinic={location}
            variant="secondary"
            label={text.openMap}
          />
          <div className="flex gap-2">
            {locateButton}
            <AppButton
              type="button"
              variant="ghost"
              onClick={() => {
                setProblem(undefined)
                change(null)
              }}
              className="text-primary"
            >
              {text.removeLocation}
            </AppButton>
          </div>
        </>
      ) : (
        <div>
          {locateButton}
          <p className="mt-1 type-caption text-muted-foreground">
            {text.atClinic}
          </p>
        </div>
      )}
    </div>
  )
}

/** Decoration from the design, not a real map: the link below opens the real place. */
function MapDrawing() {
  return (
    <svg
      viewBox="0 0 480 150"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className="block h-37.5 w-full"
    >
      <rect width="480" height="150" className="fill-muted" />
      <path
        d="M-10 128C90 96 150 150 260 124s150-10 240-34v70H-10Z"
        className="fill-secondary"
      />
      <g className="fill-none stroke-card" strokeLinecap="round">
        <path d="M-10 74 490 50" strokeWidth="16" />
        <path d="M104-10 128 160M352-10 330 160" strokeWidth="10" />
        <path d="M-10 26 490 8M222-10 240 160" strokeWidth="6" />
      </g>
      <g className="fill-border">
        <rect x="146" y="28" width="58" height="26" rx="5" />
        <rect x="258" y="22" width="66" height="24" rx="5" />
        <rect x="146" y="84" width="72" height="24" rx="5" />
        <rect x="258" y="78" width="58" height="26" rx="5" />
        <rect x="26" y="34" width="60" height="26" rx="5" />
        <rect x="374" y="74" width="70" height="22" rx="5" />
      </g>
      <g transform="translate(-2 36)">
        <path
          d="M236 66c-16-17-24-27-24-37a24 24 0 0 1 48 0c0 10-8 20-24 37Z"
          className="fill-primary"
        />
        <circle cx="236" cy="29" r="9" className="fill-card" />
      </g>
    </svg>
  )
}
