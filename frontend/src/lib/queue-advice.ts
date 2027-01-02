import type { Booking } from "@shared/bookings"
import type { LiveQueue } from "@shared/live-queue"

import { formatClock, formatTime } from "@/lib/format-session"
import { formatToken } from "@/lib/format-token"
import { getQueueStage, hasArrived, LEAVE_AT } from "@/lib/queue-stage"
import { liveQueueText } from "@/pages/live-queue-text"
import type { Language } from "@/stores/language-store"

/** P10's title, and what to do now. The page and the alert use the same words. */
export function getQueueAdvice(
  booking: Booking,
  queue: LiveQueue,
  language: Language
): { head: string; title: string; detail: string } {
  const text = liveQueueText[language]
  const isThere = hasArrived(queue)
  const ahead = queue.ahead ?? 0
  const head = ahead === 0 ? text.next : text.ahead(ahead)

  switch (getQueueStage(queue)) {
    case "INSIDE":
      return { head: text.inside, title: text.goIn, detail: text.goInDetail }
    case "MISSED":
      return {
        head: text.missed,
        title: text.talkToDesk,
        // How many others go first is in the card below.
        detail: queue.status === "NO_SHOW" ? text.noShowDetail : text.tellDesk,
      }
    case "STAY":
      return {
        head,
        title: isThere ? text.stayNear : text.stayHome,
        detail: getStayDetail(),
      }
    case "LEAVE":
      return isThere
        ? { head, title: text.stayThere, detail: text.almost }
        : {
            head,
            title: text.leaveNow,
            detail: text.leaveNowDetail(booking.clinic.name),
          }
    case "COME":
      return isThere
        ? { head, title: text.stayThere, detail: text.almost }
        : { head, title: text.beThere, detail: text.tellDesk }
    case "NEXT":
      return isThere
        ? {
            head,
            title: text.atTheDoor,
            detail: text.calledSoon(formatToken(booking.token)),
          }
        : { head, title: text.beThere, detail: text.tellDesk }
  }

  function getStayDetail() {
    if (!queue.hasStarted) {
      return text.doctorStarts(formatTime(booking.session.start, language))
    }
    return isThere ? text.comeBackAt(LEAVE_AT) : text.leaveAt(LEAVE_AT)
  }
}

/** "About 6:35 pm", or "Now". null when the patient has missed their turn. */
export function getTurnText(
  { status, turnAt }: LiveQueue,
  language: Language
): string | null {
  const text = liveQueueText[language]
  if (status === "WITH_DOCTOR") return text.now
  return turnAt === null ? null : text.about(formatClock(turnAt, language))
}

/** When they go in: from the live queue, else the estimate from the booking. ISO format. */
export function getTurnTime(
  booking: Booking,
  queue: LiveQueue | undefined
): string {
  return queue?.turnAt ?? booking.estimatedAt
}
