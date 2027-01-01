import type { Booking } from "@shared/bookings"
import { House, Send, Wallet } from "lucide-react"

import { ProfileCard } from "@/components/app/ProfileCard"
import { StepList } from "@/components/app/StepList"
import { formatFee } from "@/lib/booking-rows"
import { formatClock, formatDate, formatTime } from "@/lib/format-session"
import type { VisitStage } from "@/lib/visit-stage"
import { tokenText } from "@/pages/token-text"
import { useLanguageStore } from "@/stores/language-store"

type NextStepsProps = {
  booking: Booking
  stage: Exclude<VisitStage, "OVER">
}

/** What the patient does from now until the visit. */
export function NextSteps({ booking, stage }: NextStepsProps) {
  const language = useLanguageStore((state) => state.language)
  const text = tokenText[language]
  const { session, serverDate, estimatedAt, token, fee, paymentMode } = booking
  const isToday = session.date === serverDate
  const start = formatTime(session.start, language)
  const turn = formatClock(estimatedAt, language)

  const steps = [
    ...(stage === "DUE"
      ? [
          {
            icon: Send,
            title: text.comeNow,
            detail: text.comeNowDetail(turn),
          },
        ]
      : [
          {
            icon: House,
            title: text.stayHome,
            detail:
              stage === "STARTED"
                ? text.doctorStarted(start)
                : text.doctorStarts(start),
          },
          {
            icon: Send,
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
