import { useState, type ReactNode } from "react"
import type { PaymentCheck } from "@shared/payment-checks"
import { cn } from "cn"
import { ShieldCheck, TriangleAlert } from "lucide-react"

import { CopyButton } from "@/components/app/CopyButton"
import { DetailRows } from "@/components/app/DetailRows"
import { PaymentScreenshot } from "@/components/app/PaymentScreenshot"
import { formatFee } from "@/lib/booking-rows"
import {
  formatDate,
  formatDay,
  formatSentAt,
  formatTimeRange,
} from "@/lib/format-session"
import { formatUtr } from "@/lib/utr"
import type { PaymentChecksText } from "@/pages/payment-checks-text"
import { useLanguageStore } from "@/stores/language-store"

type PaymentCheckCardProps = {
  check: PaymentCheck
  screenshotUrl: string
  /** Today in India. */
  serverDate: string
  text: PaymentChecksText
  /** The reasons, while one is being chosen. */
  reasons: ReactNode
  /** Desktop only: smaller screens have them at the bottom. */
  actions: ReactNode
}

/** One payment to compare with the clinic's bank app. */
export function PaymentCheckCard({
  check,
  screenshotUrl,
  serverDate,
  text,
  reasons,
  actions,
}: PaymentCheckCardProps) {
  const language = useLanguageStore((state) => state.language)
  const [hasCopyFailed, setHasCopyFailed] = useState(false)
  const { session, sameUtr } = check

  return (
    <div className="flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground lg:gap-5 lg:p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-8">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 md:flex-1">
          <div>
            <p className="type-caption text-muted-foreground">{text.amount}</p>
            <p className="type-number tabular-nums">{formatFee(check.fee)}</p>
          </div>
          {check.isSecondTry && (
            <p className="rounded-full bg-warning-soft px-3 py-[3px] type-caption text-warning-soft-foreground">
              {text.sentAgain}
            </p>
          )}
        </div>
        <div className="min-w-0 md:flex-3">
          <div className="flex items-center gap-1 rounded-lg bg-accent py-2 pr-1.5 pl-3 text-accent-foreground">
            <div className="min-w-0 flex-1">
              <p className="type-caption text-muted-foreground">{text.utr}</p>
              <p className="type-heading tabular-nums">
                {formatUtr(check.utr)}
              </p>
            </div>
            <CopyButton
              value={check.utr}
              label={text.copy}
              copiedLabel={text.copied}
              onCopy={(worked) => setHasCopyFailed(!worked)}
              // Narrow enough to keep the number on one line at 360px.
              className="w-auto min-w-25"
            />
          </div>
          <p
            role="alert"
            className="type-caption text-destructive not-empty:mt-2"
          >
            {hasCopyFailed && text.copyFailed}
          </p>
        </div>
      </div>

      {sameUtr && (
        <p className="flex gap-3 rounded-lg bg-warning-soft px-4 py-3 type-body text-warning-soft-foreground">
          <TriangleAlert className="mt-1 size-5 shrink-0" aria-hidden />
          <span>
            {text.sameUtr(
              sameUtr.ref,
              sameUtr.token,
              formatDate(sameUtr.date, language)
            )}
          </span>
        </p>
      )}

      <div className="flex flex-col gap-4 md:flex-row md:gap-6">
        <div className="min-w-0 md:flex-1">
          <DetailRows
            rows={[
              { label: text.patient, value: check.patientName },
              { label: text.token, value: check.token },
              { label: text.doctor, value: check.doctorName },
              {
                label: text.session,
                value: `${formatDay(session.date, serverDate, language)}, ${formatTimeRange(session.start, session.end, language)}`,
              },
              {
                label: text.sent,
                value: formatSentAt(check.sentAt, serverDate, language),
              },
            ]}
          />
        </div>
        <PaymentScreenshot
          url={screenshotUrl}
          text={text}
          // On phones the reasons take its place, so they are in view at once.
          className={cn("md:w-55 md:shrink-0", reasons && "max-md:hidden")}
        />
      </div>

      {reasons}

      <p className="flex gap-3 type-body">
        <ShieldCheck
          className="mt-1 size-5 shrink-0 text-primary"
          aria-hidden
        />
        <span>{text.bankFirst}</span>
      </p>
      <div className="hidden lg:block">{actions}</div>
    </div>
  )
}
