import { useId } from "react"
import type { PaymentCheck } from "@shared/payment-checks"
import { cn } from "cn"
import { Search } from "lucide-react"

import { AppInput } from "@/components/app/AppInput"
import { formatFee } from "@/lib/booking-rows"
import { getInitial } from "@/lib/get-initial"
import type { PaymentChecksText } from "@/pages/payment-checks-text"

const MINUTE_MS = 60_000
/** Patients are told that they can call after this time. */
const LONG_WAIT_MINUTES = 30

type PaymentCheckListProps = {
  checks: PaymentCheck[]
  /** Time of the answer with these checks. */
  serverNow: string
  selectedId: string | undefined
  search: string
  /** A decision is being saved. Choosing another payment now would lose its "Undo". */
  isLocked: boolean
  text: PaymentChecksText
  onSearchChange: (search: string) => void
  onSelect: (check: PaymentCheck) => void
}

/** All payments that wait. The search is on desktop only, as in the design. */
export function PaymentCheckList({
  checks,
  serverNow,
  selectedId,
  search,
  isLocked,
  text,
  onSearchChange,
  onSelect,
}: PaymentCheckListProps) {
  const searchId = useId()
  const words = simplify(search)
  const found = checks.filter(({ patientName, utr }) =>
    simplify(patientName + utr).includes(words)
  )

  return (
    <section aria-label={text.allWaiting} className="flex flex-col gap-4">
      <h2 className="-mb-1 type-heading xl:hidden">{text.allWaiting}</h2>
      <div className="hidden lg:block">
        <label htmlFor={searchId} className="mb-1 block type-caption">
          {text.find}
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-primary"
            aria-hidden
          />
          <AppInput
            id={searchId}
            type="search"
            autoComplete="off"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            className="pl-11"
          />
        </div>
      </div>
      <p role="status" className="type-body empty:hidden">
        {found.length === 0 && text.nothingFound}
      </p>
      <ul className="flex flex-col gap-2">
        {found.map((check) => {
          const isSelected = check.id === selectedId
          const minutes = getWaitingMinutes(check, serverNow)
          return (
            <li key={check.id}>
              <button
                type="button"
                aria-current={isSelected ? "true" : undefined}
                // Not "disabled": that would take the focus away for a moment.
                aria-disabled={isLocked}
                onClick={() => {
                  if (!isLocked) onSelect(check)
                }}
                className={cn(
                  "flex w-full aria-disabled:cursor-wait items-center gap-3 rounded-lg border px-4 py-3.5 text-left",
                  isSelected
                    ? "border-primary bg-secondary text-secondary-foreground inset-ring inset-ring-primary"
                    : "bg-card text-card-foreground hover:bg-accent"
                )}
              >
                <span
                  aria-hidden
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-dusk type-label text-dusk-foreground"
                >
                  {getInitial(check.patientName)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block type-label wrap-break-word">
                    {check.patientName}
                  </span>
                  <span
                    className={cn(
                      "block type-caption",
                      !isSelected && "text-muted-foreground"
                    )}
                  >
                    {check.isSecondTry
                      ? text.tokenAgain(check.token)
                      : text.tokenNumber(check.token)}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block type-label tabular-nums">
                    {formatFee(check.fee)}
                  </span>
                  <span
                    className={cn(
                      "block type-caption",
                      minutes >= LONG_WAIT_MINUTES && "text-warning"
                    )}
                  >
                    <span className="sr-only">{text.waiting} </span>
                    {text.duration(minutes)}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** So that "1234 5678" finds "12345678", and "meera j" finds "Meera Joshi". */
function simplify(words: string) {
  return words.toLowerCase().replace(/\s/g, "")
}

function getWaitingMinutes({ sentAt }: PaymentCheck, serverNow: string) {
  const time = new Date(serverNow).getTime() - new Date(sentAt).getTime()
  return Math.max(0, Math.floor(time / MINUTE_MS))
}
