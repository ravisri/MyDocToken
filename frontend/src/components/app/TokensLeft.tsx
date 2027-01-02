import type { WalkInSession } from "@shared/walk-ins"

import type { WalkInText } from "@/pages/walk-in-text"

type TokensLeftProps = { session: WalkInSession; text: WalkInText }

/** How many tokens a session can still give. A card on desktop, plain on phones. */
export function TokensLeft({ session, text }: TokensLeftProps) {
  const { seatsLeft, capacity, type } = session
  const given = capacity - seatsLeft

  return (
    <div className="flex flex-col gap-2 lg:gap-3 lg:rounded-xl lg:border lg:bg-card lg:px-6 lg:py-5 lg:text-card-foreground">
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <p className="type-label">
          {text.tokensLeft(seatsLeft, text.thisSession[type])}
        </p>
        <p className="type-caption text-muted-foreground tabular-nums">
          {text.given(given, capacity)}
        </p>
      </div>
      {/* The same numbers are in the text. */}
      <div aria-hidden className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full bg-primary"
          style={{ width: `${(given / capacity) * 100}%` }}
        />
      </div>
    </div>
  )
}
