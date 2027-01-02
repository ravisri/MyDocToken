import { useId } from "react"
import { cn } from "cn"

type FilterPillsProps<Value extends string> = {
  /** What the pills choose, for screen readers. */
  label: string
  options: { value: Value; name: string; count?: number }[]
  value: Value
  onValueChange: (value: Value) => void
}

/** Pills to show only a part of a list. On phones the row scrolls sideways. */
export function FilterPills<Value extends string>({
  label,
  options,
  value,
  onValueChange,
}: FilterPillsProps<Value>) {
  const groupName = useId()

  return (
    <div
      role="radiogroup"
      aria-label={label}
      // The negative margins let pills reach the screen edge and keep the focus outline visible.
      className="-mx-4 -my-1.5 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1.5 lg:m-0 lg:flex-wrap lg:overflow-visible lg:p-0"
    >
      {options.map((option) => {
        const isChosen = option.value === value
        return (
          <label
            key={option.value}
            className={cn(
              "relative flex min-h-(--control) shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 py-1 type-label whitespace-nowrap has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
              isChosen
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input bg-card hover:bg-accent"
            )}
          >
            {/* A real radio button, invisible on top, so arrow keys and screen readers work. */}
            <input
              type="radio"
              name={groupName}
              checked={isChosen}
              onChange={() => onValueChange(option.value)}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
            {option.name}
            {option.count !== undefined && (
              <span
                className={cn(
                  "flex h-6 min-w-6 items-center justify-center rounded-full px-[7px] type-caption font-semibold tabular-nums",
                  isChosen ? "bg-card text-primary" : "bg-muted text-foreground"
                )}
              >
                {option.count}
              </span>
            )}
          </label>
        )
      })}
    </div>
  )
}
