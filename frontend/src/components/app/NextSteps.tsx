import type { Booking } from "@shared/bookings"
import { House, Send, Wallet } from "lucide-react"

import { ProfileCard } from "@/components/app/ProfileCard"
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
      <ol>
        {steps.map(({ icon: Icon, title, detail }) => (
          // The line joins this circle to the next one.
          <li
            key={title}
            className="relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 pb-5 not-last:before:absolute not-last:before:top-10 not-last:before:bottom-0 not-last:before:left-[19px] not-last:before:w-0.5 not-last:before:bg-border last:pb-0"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
              <Icon className="size-5" aria-hidden />
            </span>
            <div>
              <p className="type-label">{title}</p>
              <p className="type-caption text-muted-foreground">{detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </ProfileCard>
  )
}
