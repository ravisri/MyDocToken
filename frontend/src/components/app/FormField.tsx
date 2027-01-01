import { useId, type ReactNode } from "react"

type ControlProps = {
  id: string
  "aria-invalid": boolean
  "aria-describedby": string | undefined
}

type FormFieldProps = {
  label: string
  /** What is wrong with the value. */
  error?: string
  className?: string
  /** Draws the input. Spread the given props on it, so screen readers connect it to the label. */
  children: (props: ControlProps) => ReactNode
}

/** An input with its label above and its problem below. */
export function FormField({
  label,
  error,
  className,
  children,
}: FormFieldProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block type-label">
        {label}
      </label>
      {children({
        id,
        "aria-invalid": error !== undefined,
        "aria-describedby": error === undefined ? undefined : errorId,
      })}
      {error !== undefined && (
        <p id={errorId} className="mt-1 type-caption text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
