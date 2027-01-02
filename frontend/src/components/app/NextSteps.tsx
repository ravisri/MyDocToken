import type { Booking } from "@shared/bookings"
import type { LiveQueue } from "@shared/live-queue"
import { House, Navigation, Wallet } from "lucide-react"

import { ProfileCard } from "@/components/app/ProfileCard"
import { StepList } from "@/components/app/StepList"
import { formatFee } from "@/lib/booking-rows"
import { formatClock, formatDate, formatTime } from "@/lib/format-session"
import { getQueueAdvice, getTurnTime } from "@/lib/queue-advice"
import type { VisitStage } from "@/lib/visit-stage"
import { tokenText } from "@/pages/token-text"
import { useLanguageStore } from "@/stores/language-store"

type NextStepsProps = {
  booking: Booking
  /** On the day of the visit. Then its numbers are used, not the ones from the booking. */
  queue: LiveQueue | undefined
  stage: Exclude<VisitStage, "OVER">
}

/** What the patient does from now until the visit. */
export function NextSteps({ booking, queue, stage }: NextStepsProps) {
  const language = useLanguageStore((state) => state.language)
  const text = tokenText[language]
  const { session, serverDate, token, fee, paymentMode } = booking
  const isToday = session.date === serverDate
  const start = formatTime(session.start, language)
  const turn = formatClock(getTurnTime(booking, queue), language)
  const advice = queue && getQueueAdvice(booking, queue, language)

  const steps = [
    ...(stage === "DUE"
      ? [
          {
            icon: Navigation,
            title: advice?.title ?? text.comeNow,
            detail: advice?.head ?? text.comeNowDetail(turn),
          },
        ]
      : [
          {
            icon: House,
            title: text.stayHome,
            detail:
              stage === "STARTED"
                ? text.queueStarted(start)
                : text.queueStarts(start),
          },
          {
            icon: Navigation,
            title: text.come,
            detail: text.comeDetail(
              turn,
              isToday ? undefined : formatDate(session.date, language)
            ),
          },
        ]),
    {
      icon: Wallet,
      title:
        paymentMode === "CLINIC"
          ? text.showTokenAndPay(token, formatFee(fee))
          : text.showToken(token),
      detail: text.tellDesk,
    },
  ]

  return (
    <ProfileCard>
      <h2 className="type-heading">{text.nextTitle}</h2>
      <StepList steps={steps} />
    </ProfileCard>
  )
}
