import type { ReactNode } from "react"

import { formatToken } from "@/lib/format-token"

type TokenTicketProps = {
  /** Above the number, such as "Next token". */
  label: string
  token: number
  /** Names this part of the page for screen readers. */
  title: string
  /** Phones only: a thin line around the ticket, for a page where it lies on a pale background. */
  hasBorder?: boolean
  /** Right side: time and a note. */
  children: ReactNode
}

/** A token number on a yellow stub with a tear line. */
export function TokenTicket({
  label,
  token,
  title,
  hasBorder = false,
  children,
}: TokenTicketProps) {
  const ticket = (
    <section
      aria-label={title}
      className="grid grid-cols-[7rem_minmax(0,1fr)] overflow-hidden rounded-xl ticket-side"
    >
      <div className="flex flex-col justify-center border-r-2 border-dashed border-turn-foreground bg-turn px-2 py-4 text-center text-turn-foreground">
        <p className="type-caption">{label}</p>
        <p className="type-number tabular-nums">{formatToken(token)}</p>
      </div>
      <div className="flex flex-col justify-center bg-card py-4 pr-4 pl-5 text-card-foreground">
        {children}
      </div>
    </section>
  )
  if (!hasBorder) return ticket

  // Around the ticket, because the notches would cut through a border of its own.
  return (
    <div className="rounded-[calc(var(--radius)+7px)] border md:border-0">
      {ticket}
    </div>
  )
}
