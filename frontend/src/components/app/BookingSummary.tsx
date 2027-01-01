import type { ReactNode } from "react"

import { ProfileCard } from "@/components/app/ProfileCard"
import { getInitial } from "@/lib/get-initial"

type BookingSummaryProps = {
  title: string
  /** Shown in place of the title. Screen readers still hear the title. */
  header?: ReactNode
  doctorName: string
  /** Under the doctor's name, such as "Sri Sai Clinic · ₹300". */
  detail: string
  rows: { label: string; value: string }[]
  /** The main button and the note under it. */
  children?: ReactNode
}

/** What the patient is booking. */
export function BookingSummary({
  title,
  header,
  doctorName,
  detail,
  rows,
  children,
}: BookingSummaryProps) {
  return (
    <ProfileCard>
      <h2 className={header ? "sr-only" : "type-heading"}>{title}</h2>
      {header}
      <div className="flex items-center gap-3 rounded-lg bg-accent p-3 text-accent-foreground">
        <span
          aria-hidden
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-dusk type-heading text-dusk-foreground"
        >
          {getInitial(doctorName)}
        </span>
        <div className="min-w-0">
          <p className="type-label wrap-break-word">{doctorName}</p>
          <p className="type-caption wrap-break-word text-muted-foreground">
            {detail}
          </p>
        </div>
      </div>
      <dl className="type-body">
        {rows.map(({ label, value }) => (
          <div key={label} className="flex justify-between gap-4 py-1.5">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      {children}
    </ProfileCard>
  )
}
