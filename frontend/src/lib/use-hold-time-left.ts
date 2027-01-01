import { useEffect, useState } from "react"
import type { Booking } from "@shared/bookings"

/**
 * Milliseconds until the seat is released. Uses the server's clock, because the phone's
 * clock can be wrong. Call it once per page: onEnd runs once, when the time is over.
 * receivedAt is the phone's time when the booking arrived (dataUpdatedAt of its query).
 */
export function useHoldTimeLeft(
  booking: Booking,
  receivedAt: number,
  onEnd: () => void
): number {
  const [now, setNow] = useState(() => Date.now())
  const timeLeft = getTimeLeft(booking, receivedAt, now)
  const hasEnded = timeLeft === 0

  useEffect(() => {
    if (hasEnded) return
    const interval = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(interval)
  }, [hasEnded])

  useEffect(() => {
    if (hasEnded) onEnd()
    // Only when the time runs out, not when the page renders again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasEnded])

  return timeLeft
}

function getTimeLeft(
  { holdExpiresAt, serverNow }: Booking,
  receivedAt: number,
  now: number
) {
  if (!holdExpiresAt) return 0
  const leftOnArrival = Date.parse(holdExpiresAt) - Date.parse(serverNow)
  const passed = Math.max(0, now - receivedAt)
  return Math.max(0, leftOnArrival - passed)
}
