import {
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from "react"
import type { DayAvailability } from "@shared/doctors"
import { cn } from "cn"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { AppButton } from "@/components/app/AppButton"
import { formatDate, formatDay, getDateParts } from "@/lib/format-session"
import type { BookingText } from "@/pages/booking-text"
import { useLanguageStore } from "@/stores/language-store"

/** A mouse that moves less than this is a click. */
const DRAG_PX = 6

type DayPickerProps = {
  days: DayAvailability[]
  /** Today in India, from the server. */
  serverDate: string
  value: string
  /** The picker is in a narrow column, so the days never all fit, not even on desktop. */
  isNarrow?: boolean
  text: BookingText
  onValueChange: (date: string) => void
}

/** Choose one of the next 8 days. On phones the row scrolls sideways. */
export function DayPicker({
  days,
  serverDate,
  value,
  isNarrow = false,
  text,
  onValueChange,
}: DayPickerProps) {
  const id = useId()
  const rowRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ startX: number; startScroll: number } | null>(null)
  const hasDraggedRef = useRef(false)
  const [isAtEnd, setIsAtEnd] = useState(false)

  // The chosen day can be outside the screen, for example after a refresh.
  useEffect(() => {
    const row = rowRef.current
    const day = row?.querySelector("input:checked")?.closest("label")
    if (!row || !day) return
    const isVisible =
      day.offsetLeft >= row.scrollLeft &&
      day.offsetLeft + day.offsetWidth <= row.scrollLeft + row.clientWidth
    if (!isVisible) {
      row.scrollLeft = day.offsetLeft - (row.clientWidth - day.offsetWidth) / 2
    }
  }, [value])

  function handleScroll() {
    const row = rowRef.current
    if (!row) return
    const room = row.scrollWidth - row.clientWidth
    setIsAtEnd(room > 0 && row.scrollLeft > room / 2)
  }

  function showOtherDates() {
    const row = rowRef.current
    if (row) row.scrollLeft = isAtEnd ? 0 : row.scrollWidth
  }

  // With a mouse, the row can be dragged. Touch screens scroll it without our help.
  function handlePointerDown(event: PointerEvent) {
    hasDraggedRef.current = false
    const row = rowRef.current
    if (!row || event.pointerType !== "mouse" || event.button !== 0) return
    dragRef.current = { startX: event.clientX, startScroll: row.scrollLeft }
  }

  function handlePointerMove(event: PointerEvent) {
    const row = rowRef.current
    const drag = dragRef.current
    if (!row || !drag) return
    const distance = event.clientX - drag.startX
    if (Math.abs(distance) > DRAG_PX) hasDraggedRef.current = true
    if (!hasDraggedRef.current) return
    // Snapping to a day would make the row jump under the mouse.
    row.style.scrollSnapType = "none"
    row.scrollLeft = drag.startScroll - distance
  }

  function handlePointerEnd() {
    dragRef.current = null
    rowRef.current?.style.removeProperty("scroll-snap-type")
  }

  /** The end of a drag is also a click. It must not choose the day under the mouse. */
  function handleClickCapture(event: MouseEvent) {
    // Arrow keys on a radio button also send a click, with detail 0.
    if (!hasDraggedRef.current || event.detail === 0) return
    hasDraggedRef.current = false
    event.preventDefault()
    event.stopPropagation()
  }

  return (
    <section aria-labelledby={`${id}-title`} className="min-w-0">
      <div className="flex min-h-(--control) items-center justify-between gap-2">
        <h2 id={`${id}-title`} className="type-heading">
          {text.whichDay}
        </h2>
        {/* From 640px on, all 8 days fit in a wide column. */}
        <AppButton
          variant="ghost"
          onClick={showOtherDates}
          className={cn("px-0 text-primary", !isNarrow && "sm:hidden")}
        >
          {isAtEnd && <ChevronLeft className="size-5" aria-hidden />}
          {isAtEnd ? text.earlierDates : text.laterDates}
          {!isAtEnd && <ChevronRight className="size-5" aria-hidden />}
        </AppButton>
      </div>
      {/* The negative margins let days reach the screen edge and keep the focus outline visible. */}
      <div
        ref={rowRef}
        role="radiogroup"
        aria-labelledby={`${id}-title`}
        onScroll={handleScroll}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerLeave={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onClickCapture={handleClickCapture}
        className="relative -mx-4 -my-1.5 flex snap-x snap-proximity scroll-px-4 [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1.5 select-none"
      >
        {days.map((day) => (
          <DayOption
            key={day.date}
            name={id}
            day={day}
            isToday={day.date === serverDate}
            serverDate={serverDate}
            checked={day.date === value}
            text={text}
            onChoose={() => onValueChange(day.date)}
          />
        ))}
      </div>
    </section>
  )
}

type DayOptionProps = {
  name: string
  day: DayAvailability
  isToday: boolean
  serverDate: string
  checked: boolean
  text: BookingText
  onChoose: () => void
}

function DayOption({
  name,
  day: { date, sessions },
  isToday,
  serverDate,
  checked,
  text,
  onChoose,
}: DayOptionProps) {
  const language = useLanguageStore((state) => state.language)
  const { weekday, day, month } = getDateParts(date, language)
  const isOpen = sessions.some(({ status }) => status === "OPEN")
  const isFull = sessions.some(({ status }) => status === "FULL")
  const closedText = sessions.length > 0 ? text.sessionOver : text.closed
  const problem = isOpen ? null : isFull ? text.full : closedText
  // The chosen day stays active when its last token goes, so the patient can see why.
  const disabled = !isOpen && !checked

  const label = [
    isToday && formatDay(date, serverDate, language),
    formatDate(date, language),
    problem,
  ]
  return (
    <label
      className={cn(
        "relative flex min-h-26 flex-[1_0_4.25rem] snap-start flex-col items-center justify-center rounded-lg border px-1 py-2 text-center has-focus-visible:z-10 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
        disabled && "bg-muted text-muted-foreground",
        checked && "border-primary bg-primary text-primary-foreground",
        !disabled && !checked && "border-input bg-card hover:bg-accent"
      )}
    >
      {/* A real radio button, invisible on top, so arrow keys and screen readers work. */}
      <input
        type="radio"
        name={name}
        checked={checked}
        disabled={disabled}
        onChange={onChoose}
        aria-label={label.filter(Boolean).join(", ")}
        className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
      />
      <span className="type-caption">
        {isToday ? formatDay(date, serverDate, language) : weekday}
      </span>
      <span className="type-heading">{day}</span>
      <span className="type-caption">{problem ?? month}</span>
    </label>
  )
}
