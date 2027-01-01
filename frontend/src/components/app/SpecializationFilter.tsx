import { useEffect, useId, useRef, type ReactNode } from "react"
import type { Specialization } from "@shared/doctors"
import { cn } from "cn"
import { ListFilter } from "lucide-react"

import {
  specializationIds,
  specializations,
} from "@/components/app/specializations"
import { useLanguageStore } from "@/stores/language-store"

type SpecializationFilterProps = {
  title: string
  allLabel: string
  value: Specialization | null
  /** Missing until the first answer arrives. */
  counts: Record<Specialization, number> | undefined
  onValueChange: (value: Specialization | null) => void
}

/** Choose one type of doctor. Phone: a row of pills that scrolls. Desktop: a list with counts. */
export function SpecializationFilter({
  title,
  allLabel,
  value,
  counts,
  onValueChange,
}: SpecializationFilterProps) {
  const id = useId()
  const language = useLanguageStore((state) => state.language)
  const rowRef = useRef<HTMLDivElement>(null)
  const total =
    counts && Object.values(counts).reduce((sum, count) => sum + count, 0)

  // The chosen pill can be outside the screen, for example after coming from Home.
  useEffect(() => {
    const row = rowRef.current
    const pill = row?.querySelector("input:checked")?.closest("label")
    if (!row || !pill) return
    row.scrollLeft = pill.offsetLeft - (row.clientWidth - pill.offsetWidth) / 2
  }, [value])

  return (
    <div
      role="radiogroup"
      aria-labelledby={`${id}-title`}
      className="min-w-0 lg:rounded-xl lg:border lg:bg-card lg:px-3 lg:pt-5 lg:pb-3"
    >
      <h2
        id={`${id}-title`}
        className="mb-2 type-label lg:px-2 lg:type-heading"
      >
        {title}
      </h2>
      {/* The negative margins let pills reach the screen edge and keep the focus outline visible. */}
      <div
        ref={rowRef}
        className="relative -mx-4 -my-1.5 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1.5 md:-mx-6 md:px-6 lg:m-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:p-0"
      >
        <Option
          name={id}
          icon={<ListFilter className="size-5" aria-hidden />}
          colorClass="bg-secondary text-secondary-foreground"
          label={allLabel}
          count={total}
          checked={value === null}
          onChoose={() => onValueChange(null)}
        />
        {specializationIds.map((specialization) => {
          const {
            icon: Icon,
            colorClass,
            name,
          } = specializations[specialization]
          return (
            <Option
              key={specialization}
              name={id}
              icon={<Icon className="size-5" aria-hidden />}
              colorClass={colorClass}
              label={name[language]}
              count={counts?.[specialization]}
              checked={value === specialization}
              onChoose={() => onValueChange(specialization)}
            />
          )
        })}
      </div>
    </div>
  )
}

type OptionProps = {
  /** The same for every option, so the browser treats them as one group. */
  name: string
  icon: ReactNode
  colorClass: string
  label: string
  count: number | undefined
  checked: boolean
  onChoose: () => void
}

function Option({
  name,
  icon,
  colorClass,
  label,
  count,
  checked,
  onChoose,
}: OptionProps) {
  return (
    <label
      className={cn(
        "relative flex min-h-(--control) shrink-0 cursor-pointer items-center gap-2 rounded-full border py-1 pr-5 pl-1.5 type-label whitespace-nowrap has-focus-visible:z-10 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring lg:min-h-13 lg:gap-3 lg:rounded-lg lg:border-0 lg:pr-3 lg:pl-2 lg:type-body lg:whitespace-normal",
        checked
          ? "border-primary bg-primary text-primary-foreground"
          : "border-input bg-card hover:bg-accent"
      )}
    >
      {/* A real radio button, invisible on top, so arrow keys and screen readers work. */}
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChoose}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      />
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full",
          colorClass
        )}
      >
        {icon}
      </span>
      <span className="grow">{label}</span>
      {count !== undefined && (
        <span
          className={cn(
            "hidden type-caption lg:inline",
            !checked && "text-muted-foreground"
          )}
        >
          {count}
        </span>
      )}
    </label>
  )
}
