import { useRef, type ReactNode } from "react"
import type {
  DoctorAvailabilityResponse,
  PaymentMode,
  SessionAvailability,
} from "@shared/doctors"
import { cn } from "cn"

import { useDoctorAvailability } from "@/api/doctors"
import { CardError, ProfileCard } from "@/components/app/ProfileCard"
import { Skeleton } from "@/components/ui/skeleton"
import { findNextOpenSession, getTodaySessions } from "@/lib/availability"
import {
  formatClock,
  formatSessionTitle,
  formatTimeRange,
} from "@/lib/format-session"
import { isFailed } from "@/lib/is-failed"
import type { DoctorProfileText } from "@/pages/doctor-profile-text"
import { useLanguageStore } from "@/stores/language-store"

const seatClass = {
  taken: "bg-border",
  held: "border-2 border-info bg-info-soft",
  pending: "border-2 border-warning bg-warning-soft",
  free: "bg-primary",
}

type SeatsCardProps = {
  doctorId: string
  paymentMode: PaymentMode
  text: DoctorProfileText
  /** The booking button. Phones show it at the bottom of the screen instead. */
  children: ReactNode
}

/** Tokens left in the next session that can be booked. */
export function SeatsCard({
  doctorId,
  paymentMode,
  text,
  children,
}: SeatsCardProps) {
  const query = useDoctorAvailability(doctorId)
  const headingRef = useRef<HTMLHeadingElement>(null)

  return (
    <ProfileCard>
      {query.data ? (
        <NextSession
          availability={query.data}
          showPending={paymentMode === "UPI"}
          text={text}
        />
      ) : (
        <>
          <h2 ref={headingRef} tabIndex={-1} className="type-heading">
            {text.seatsTitle}
          </h2>
          {isFailed(query) ? (
            <CardError
              message={text.seatsFailed}
              retryLabel={text.tryAgain}
              onRetry={() => {
                void query.refetch()
                // The button is about to disappear, so move the focus to the title.
                headingRef.current?.focus()
              }}
            />
          ) : (
            <>
              <p role="status" className="sr-only">
                {text.loading}
              </p>
              <Skeleton className="h-40 rounded-lg" />
            </>
          )}
        </>
      )}
      {children}
    </ProfileCard>
  )
}

type NextSessionProps = {
  availability: DoctorAvailabilityResponse
  /** Also shows "0 payment pending". Other clinics show it only when there are some. */
  showPending: boolean
  text: DoctorProfileText
}

function NextSession({ availability, showPending, text }: NextSessionProps) {
  const language = useLanguageStore((state) => state.language)
  const { serverDate, serverNow } = availability
  const next = findNextOpenSession(availability)
  const updated = text.updated(formatClock(serverNow, language))

  if (!next) {
    return (
      <div>
        <h2 className="type-heading">{text.noTokens}</h2>
        <p className="type-caption text-muted-foreground">{updated}</p>
      </div>
    )
  }

  const { date, session } = next
  const isFullToday =
    date !== serverDate &&
    getTodaySessions(availability).some(({ status }) => status === "FULL")

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="type-heading">
            {formatSessionTitle(
              { date, type: session.type },
              serverDate,
              language
            )}
          </h2>
          <p className="type-caption text-muted-foreground">
            {formatTimeRange(session.start, session.end, language, {
              withDayPart: false,
            })}
            . {updated}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="type-number tabular-nums">{session.seatsLeft}</p>
          <p className="type-caption">{text.leftOf(session.capacity)}</p>
        </div>
      </div>
      {isFullToday && <p className="type-body">{text.fullToday}</p>}
      <SeatGrid session={session} />
      <ul className="flex flex-wrap gap-x-4 gap-y-1 type-caption">
        <LegendItem
          colorClass={seatClass.taken}
          label={text.confirmed(session.confirmed)}
        />
        {session.held > 0 && (
          <LegendItem
            colorClass={seatClass.held}
            label={text.held(session.held)}
          />
        )}
        {(showPending || session.pending > 0) && (
          <LegendItem
            colorClass={seatClass.pending}
            label={text.paymentPending(session.pending)}
          />
        )}
        <LegendItem
          colorClass={seatClass.free}
          label={text.available(session.seatsLeft)}
        />
      </ul>
    </>
  )
}

/** One small box per token. The same numbers are in the text, so screen readers skip it. */
function SeatGrid({ session }: { session: SessionAvailability }) {
  const { capacity, pending, held, seatsLeft } = session
  const firstFree = capacity - seatsLeft
  const firstPending = firstFree - pending
  const firstHeld = firstPending - held

  function getColorClass(index: number) {
    if (index >= firstFree) return seatClass.free
    if (index >= firstPending) return seatClass.pending
    return index >= firstHeld ? seatClass.held : seatClass.taken
  }

  return (
    <div aria-hidden className="grid grid-cols-10 gap-1.5">
      {Array.from({ length: capacity }, (_, index) => (
        <span
          key={index}
          className={cn("h-5.5 rounded-[6px]", getColorClass(index))}
        />
      ))}
    </div>
  )
}

type LegendItemProps = { colorClass: string; label: string }

function LegendItem({ colorClass, label }: LegendItemProps) {
  return (
    <li className="flex items-center gap-1.5">
      <span
        aria-hidden
        className={cn("size-4 shrink-0 rounded-[5px]", colorClass)}
      />
      {label}
    </li>
  )
}
