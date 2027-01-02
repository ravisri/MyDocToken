import { useId, type ReactNode } from "react"

import { FieldErrorText } from "@/components/app/FieldErrorText"

type ControlProps = {
  id: string
  "aria-invalid": boolean
  "aria-describedby": string | undefined
}

type FormFieldProps = {
  label: string
  /** Beside the label, such as how many digits are typed. */
  hint?: string
  /** What is wrong with the value. */
  error?: string
  /** For a problem that changes while typing: it is read out, and sits closer to the input. */
  hasLiveError?: boolean
  /** Small text below, such as the value of last time. */
  note?: string
  className?: string
  /** Draws the input. Spread the given props on it, so screen readers connect it to the label. */
  children: (props: ControlProps) => ReactNode
}

/** An input with its label above and its problem below. */
export function FormField({
  label,
  hint,
  error,
  hasLiveError = false,
  note,
  className,
  children,
}: FormFieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const noteId = `${id}-note`
  const describedBy = [
    hint !== undefined && hintId,
    error !== undefined && errorId,
    note !== undefined && noteId,
  ].filter(Boolean)

  return (
    <div className={className}>
      <div className="mb-1 flex items-center justify-between gap-2">
        <label htmlFor={id} className="type-label">
          {label}
        </label>
        {hint !== undefined && (
          <span id={hintId} className="type-caption text-muted-foreground">
            {hint}
          </span>
        )}
      </div>
      {children({
        id,
        "aria-invalid": error !== undefined,
        "aria-describedby": describedBy.join(" ") || undefined,
      })}
      {/* The alert is always on the page, so screen readers notice new words in it. */}
      <div role={hasLiveError ? "alert" : undefined}>
        {error !== undefined && (
          <p id={errorId}>
            <FieldErrorText className={hasLiveError ? "mt-1" : undefined}>
              {error}
            </FieldErrorText>
          </p>
        )}
      </div>
      {note !== undefined && (
        <p id={noteId} className="mt-1 type-caption text-muted-foreground">
          {note}
        </p>
      )}
    </div>
  )
}
