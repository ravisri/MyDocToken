import { useId } from "react"
import type { KnownPatientsResponse } from "@shared/walk-ins"
import { cn } from "cn"

import { getFirstName } from "@/lib/get-first-name"
import { getInitial } from "@/lib/get-initial"
import type { WalkInText } from "@/pages/walk-in-text"

type KnownPatient = KnownPatientsResponse["patients"][number]

type KnownPatientsProps = {
  patients: KnownPatient[]
  /** The name in the form now. */
  name: string
  text: WalkInText
  onChoose: (patient: KnownPatient) => void
}

/** People who came before with the typed number. Choosing one fills in the form. */
export function KnownPatients({
  patients,
  name,
  text,
  onChoose,
}: KnownPatientsProps) {
  const titleId = useId()

  return (
    <div
      role="group"
      aria-labelledby={titleId}
      className="rounded-lg bg-secondary px-4 pt-3 pb-4 text-secondary-foreground"
    >
      <p id={titleId} role="status" className="mb-2 type-label">
        {text.cameBefore}
      </p>
      <div className="flex flex-wrap gap-2">
        {patients.map((patient) => {
          const isChosen =
            patient.name.toLowerCase() === name.trim().toLowerCase()
          return (
            <button
              key={patient.name}
              type="button"
              aria-pressed={isChosen}
              onClick={() => onChoose(patient)}
              className={cn(
                "flex min-h-14 min-w-0 flex-[1_1_6.75rem] items-center gap-2 rounded-lg border bg-card px-3 py-2 text-left text-card-foreground hover:bg-accent",
                isChosen
                  ? "border-primary inset-ring inset-ring-primary"
                  : "border-input"
              )}
            >
              <span
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-dusk type-label text-dusk-foreground"
              >
                {getInitial(patient.name)}
              </span>
              <span className="min-w-0">
                <span className="block type-label wrap-anywhere">
                  {getShortName(patient, patients)}
                </span>
                <span className="block type-caption">
                  {text.ageOf(patient.age)}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** The first name, or the full name when someone else here has the same first name. */
function getShortName({ name }: KnownPatient, patients: KnownPatient[]) {
  const firstName = getFirstName(name)
  const sameName = patients.filter(
    (other) =>
      getFirstName(other.name).toLowerCase() === firstName.toLowerCase()
  )
  return sameName.length > 1 ? name : firstName
}
