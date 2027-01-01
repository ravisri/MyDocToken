import { cn } from "cn"

/** The bar is full at 10 minutes, the length of a hold. */
const FULL_BAR_MS = 10 * 60_000

type HoldTimerProps = {
  /** Milliseconds, from useHoldTimeLeft(). */
  timeLeft: number
  label: string
  /** Puts the bar above the time, as in the phone action bar. */
  barFirst?: boolean
}

/** How long the seat is still held, with a bar that gets shorter. */
export function HoldTimer({
  timeLeft,
  label,
  barFirst = false,
}: HoldTimerProps) {
  const seconds = Math.ceil(timeLeft / 1000)
  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
  const percent = Math.min(100, (timeLeft / FULL_BAR_MS) * 100)

  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="type-caption">{label}</p>
        <p role="timer" className="type-number text-warning tabular-nums">
          {clock}
        </p>
      </div>
      <div
        aria-hidden
        className={cn(
          "h-1.5 overflow-hidden rounded-full bg-muted",
          barFirst && "order-first"
        )}
      >
        <div className="h-full bg-warning" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
