import { useId } from "react"
import type { SessionAvailability, SessionType } from "@shared/doctors"
import { cn } from "cn"
import { Check, Sun, Sunset } from "lucide-react"

import { formatTimeRange } from "@/lib/format-session"
import type { BookingText } from "@/pages/booking-text"
import { useLanguageStore } from "@/stores/language-store"

const sessionIcons = { MORNING: Sun, EVENING: Sunset }

type SessionPickerProps = {
  /** All sessions of the chosen day, also the ones that cannot be booked. */
  sessions: SessionAvailability[]
  /** null when the chosen session has just filled up. */
  value: SessionType | null
  text: BookingText
  onValueChange: (type: SessionType) => void
}

/** Choose the morning or the evening of one day. */
export function SessionPicker({
  sessions,
  value,
  text,
  onValueChange,
}: SessionPickerProps) {
  const id = useId()

  return (
    <section>
      <h2 id={`${id}-title`} className="mb-3 type-heading">
        {text.whichSession}
      </h2>
      <div
        role="radiogroup"
        aria-labelledby={`${id}-title`}
        className="grid grid-cols-2 gap-3"
      >
        {sessions.map((session) => (
          <SessionOption
            key={session.id}
            name={id}
            session={session}
            checked={session.type === value}
            text={text}
            onChoose={() => onValueChange(session.type)}
          />
        ))}
      </div>
    </section>
  )
}

type SessionOptionProps = {
  name: string
  session: SessionAvailability
  checked: boolean
  text: BookingText
  onChoose: () => void
}

function SessionOption({
  name,
  session: { type, start, end, status, seatsLeft },
  checked,
  text,
  onChoose,
}: SessionOptionProps) {
  const language = useLanguageStore((state) => state.language)
  const Icon = sessionIcons[type]
  const isOpen = status === "OPEN"
  const problem = status === "FULL" ? text.full : text.sessionOver

  return (
    <label
      className={cn(
        "relative block min-w-0 rounded-lg border p-4 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
        !isOpen && "bg-muted text-muted-foreground",
        isOpen && !checked && "border-input bg-card hover:bg-accent",
        checked &&
          "border-primary bg-secondary text-secondary-foreground inset-ring inset-ring-primary"
      )}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        disabled={!isOpen}
        onChange={onChoose}
        className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
      />
      {isOpen && (
        <span
          aria-hidden
          className={cn(
            "absolute top-3 right-3 flex size-6 items-center justify-center rounded-full border-2",
            checked
              ? "border-primary bg-primary text-primary-foreground"
              : "border-input"
          )}
        >
          {checked && <Check className="size-4" />}
        </span>
      )}
      <Icon className="size-6" aria-hidden />
      <span className="mt-1 block type-heading wrap-break-word">
        {text.session[type]}
      </span>
      <span className="block type-caption">
        {formatTimeRange(start, end, language, { withDayPart: false })}
      </span>
      <span className="mt-2 block type-label">
        {isOpen ? text.tokensLeft(seatsLeft) : problem}
      </span>
    </label>
  )
}
