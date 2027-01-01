import type { Booking } from "@shared/bookings"

import { useExtendHold } from "@/api/bookings"
import { holdText } from "@/components/app/hold-text"
import { useHoldTimeLeft } from "@/lib/use-hold-time-left"
import { useLanguageStore } from "@/stores/language-store"

/** "I need more time" appears when this much is left. */
const LOW_TIME_MS = 2 * 60_000

type HoldOptions = {
  /** When the booking arrived (dataUpdatedAt of its query). */
  receivedAt: number
  /** The time is over. */
  onEnd: () => void
  /** The button is about to disappear, so move the keyboard focus. */
  onExtended: () => void
}

/** The countdown of a held seat, and "I need more time". Call it once per page. */
export function useHold(
  booking: Booking,
  { receivedAt, onEnd, onExtended }: HoldOptions
) {
  const text = holdText[useLanguageStore((state) => state.language)]
  const timeLeft = useHoldTimeLeft(booking, receivedAt, onEnd)
  const extendHold = useExtendHold(booking)
  const isLow = timeLeft <= LOW_TIME_MS

  function getAnnouncement() {
    if (isLow) return text.twoMinutesLeft
    return extendHold.isSuccess ? text.timeAdded : ""
  }

  return {
    timeLeft,
    canAskMoreTime: isLow && booking.canExtend,
    isExtending: extendHold.isPending,
    /** Why adding time did not work, or null. */
    problem: extendHold.isError ? text.moreTimeFailed : null,
    /** For screen readers. */
    announcement: getAnnouncement(),
    extend() {
      if (extendHold.isPending) return
      extendHold.mutate(undefined, { onSuccess: onExtended })
    },
    clearProblem() {
      if (extendHold.isError) extendHold.reset()
    },
  }
}

export type Hold = ReturnType<typeof useHold>
