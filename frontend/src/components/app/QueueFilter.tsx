import { useId } from "react"
import { cn } from "cn"

import { queueFilters, type QueueFilterName } from "@/lib/queue-filter"
import type { TodayQueueText } from "@/pages/today-queue-text"

type QueueFilterProps = {
  value: QueueFilterName
  text: TodayQueueText
  onValueChange: (value: QueueFilterName) => void
}

/** Pills to show only some patients. On phones the row scrolls sideways. */
export function QueueFilter({ value, text, onValueChange }: QueueFilterProps) {
  const name = useId()

  return (
    <div
      role="radiogroup"
      aria-label={text.show}
      // The negative margins let pills reach the screen edge and keep the focus outline visible.
      className="-mx-4 -my-1.5 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1.5 lg:m-0 lg:flex-wrap lg:overflow-visible lg:p-0"
    >
      {queueFilters.map((filter) => (
        <label
          key={filter}
          className={cn(
            "relative flex min-h-(--control) shrink-0 cursor-pointer items-center rounded-full border px-4 py-1 type-label whitespace-nowrap has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
            filter === value
              ? "border-primary bg-primary text-primary-foreground"
              : "border-input bg-card hover:bg-accent"
          )}
        >
          {/* A real radio button, invisible on top, so arrow keys and screen readers work. */}
          <input
            type="radio"
            name={name}
            checked={filter === value}
            onChange={() => onValueChange(filter)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
          {text.filters[filter]}
        </label>
      ))}
    </div>
  )
}
