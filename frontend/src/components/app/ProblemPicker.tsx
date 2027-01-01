import type { Problem } from "@shared/bookings"
import { Check } from "lucide-react"

import type { PatientDetailsText } from "@/pages/patient-details-text"

const problemIds: Problem[] = ["FEVER", "COUGH_COLD", "PAIN", "FOLLOW_UP"]

type ProblemPickerProps = {
  value: Problem[]
  text: PatientDetailsText
  onValueChange: (value: Problem[]) => void
}

/** Common reasons for a visit. The patient can choose several, or none. */
export function ProblemPicker({
  value,
  text,
  onValueChange,
}: ProblemPickerProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {problemIds.map((problem) => (
        <label
          key={problem}
          className="relative inline-flex min-h-(--control) items-center gap-2 rounded-full border border-input bg-card px-4 py-1 type-body hover:bg-accent has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
        >
          <input
            type="checkbox"
            checked={value.includes(problem)}
            onChange={(event) =>
              onValueChange(
                event.target.checked
                  ? [...value, problem]
                  : value.filter((other) => other !== problem)
              )
            }
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
          {value.includes(problem) && (
            <Check className="size-4 shrink-0" aria-hidden />
          )}
          {text.problem[problem]}
        </label>
      ))}
    </div>
  )
}
