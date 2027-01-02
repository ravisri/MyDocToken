import { useId } from "react"
import { cn } from "cn"

import { FieldErrorText } from "@/components/app/FieldErrorText"
import { getDateParts } from "@/lib/format-session"
import { useLanguageStore } from "@/stores/language-store"

/** From Monday, each with a date on that weekday to get its name from. */
const days = [1, 2, 3, 4, 5, 6, 0].map((weekday, index) => ({
  weekday,
  date: `2024-01-0${index + 1}`,
}))

type WeekdayPickerProps = {
  name: string
  label: string
  /** 0 is Sunday. */
  value: number[]
  error?: string
  onValueChange: (weekdays: number[]) => void
}

/** The days of the week, as seven buttons that can be on or off. */
export function WeekdayPicker({
  name,
  label,
  value,
  error,
  onValueChange,
}: WeekdayPickerProps) {
  const language = useLanguageStore((state) => state.language)
  const errorId = useId()

  function toggle(weekday: number) {
    onValueChange(
      value.includes(weekday)
        ? value.filter((day) => day !== weekday)
        : [...value, weekday].sort()
    )
  }

  return (
    <fieldset className="min-w-0" aria-describedby={errorId}>
      <legend className="mb-1 type-label">{label}</legend>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(3.75rem,1fr))] gap-2">
        {days.map(({ weekday, date }) => {
          const checked = value.includes(weekday)
          return (
            <label
              key={weekday}
              className={cn(
                "relative flex min-h-(--control) items-center justify-center rounded-lg border type-label has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-focus-visible:outline-solid",
                checked
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input bg-card hover:bg-accent"
              )}
            >
              <input
                type="checkbox"
                name={name}
                checked={checked}
                onChange={() => toggle(weekday)}
                className="absolute inset-0 size-full cursor-pointer opacity-0"
              />
              {getDateParts(date, language).weekday}
            </label>
          )
        })}
      </div>
      <div id={errorId} role="alert">
        {error && <FieldErrorText className="mt-1">{error}</FieldErrorText>}
      </div>
    </fieldset>
  )
}
