import { useState } from "react"
import type { Booking } from "@shared/bookings"
import { cn } from "cn"
import { ChevronDown, QrCode, ShieldCheck, Smartphone } from "lucide-react"

import { appButtonSizes } from "@/components/app/AppButton"
import { CopyButton } from "@/components/app/CopyButton"
import { UpiQrCode } from "@/components/app/UpiQrCode"
import { buttonVariants } from "@/components/ui/button"
import { formatFee } from "@/lib/booking-rows"
import { getUpiLink } from "@/lib/upi-link"
import { paymentText } from "@/pages/payment-text"
import { useLanguageStore } from "@/stores/language-store"

type UpiPaymentProps = {
  booking: Booking
  upi: NonNullable<Booking["upi"]>
  /** The patient already tapped "Open UPI app". */
  isOpened: boolean
  onOpen: () => void
}

/** Three ways to pay the clinic: open a UPI app, copy the UPI ID, or scan the code. */
export function UpiPayment({
  booking,
  upi,
  isOpened,
  onOpen,
}: UpiPaymentProps) {
  const text = paymentText[useLanguageStore((state) => state.language)]
  const [hasCopyFailed, setHasCopyFailed] = useState(false)
  const link = getUpiLink(upi, booking)
  // A long ID breaks before the "@", not in the middle of a word.
  const at = upi.id.indexOf("@")
  const [name, bank] = [upi.id.slice(0, at), upi.id.slice(at)]
  const qrLabel = text.qrLabel(upi.payeeName, booking.fee)

  return (
    <section
      aria-label={text.payment}
      className="flex min-w-0 flex-wrap items-center gap-8 rounded-xl border bg-card px-4 pt-5 pb-4 text-card-foreground md:p-6"
    >
      <div className="hidden flex-[0_1_17.5rem] flex-col items-center gap-2 rounded-xl border px-3 pt-3 pb-4 md:flex">
        <UpiQrCode link={link} label={qrLabel} className="w-62" />
        <p className="text-center type-label">{text.scan}</p>
      </div>
      <div className="flex min-w-0 flex-[1_1_17.5rem] flex-col gap-4">
        <div className="text-center md:text-left">
          <p className="type-caption text-muted-foreground">{text.amount}</p>
          <p className="type-number tabular-nums">{formatFee(booking.fee)}</p>
        </div>
        {/* Phones, and wide touch screens such as tablets: they cannot scan themselves. */}
        <div className="flex flex-col gap-2 md:hidden md:pointer-coarse:flex">
          <a
            href={link}
            onClick={onOpen}
            className={cn(
              buttonVariants({ variant: isOpened ? "secondary" : "default" }),
              appButtonSizes.default,
              "w-full"
            )}
          >
            <Smartphone className="size-5" aria-hidden />
            {isOpened ? text.openAgain : text.open}
          </a>
          <p className="text-center type-caption text-muted-foreground">
            {text.ifNotOpen}
          </p>
        </div>
        <p className="hidden type-body md:block">{text.scanOrCopy}</p>
        <div>
          <div className="flex items-center gap-2 rounded-lg bg-accent py-2 pr-2 pl-4 text-accent-foreground">
            <div className="min-w-0 flex-1">
              <p className="type-caption text-muted-foreground">{text.upiId}</p>
              {/* One tap selects it all, for when copying does not work. */}
              <p className="type-label wrap-anywhere select-all">
                {name}
                <wbr />
                {bank}
              </p>
            </div>
            <CopyButton
              value={upi.id}
              label={text.copy}
              copiedLabel={text.copied}
              onCopy={(worked) => setHasCopyFailed(!worked)}
            />
          </div>
          <p
            role="alert"
            className="type-caption text-destructive not-empty:mt-2"
          >
            {hasCopyFailed && text.copyFailed}
          </p>
        </div>
        <p className="flex gap-2 type-caption">
          <ShieldCheck className="size-5 shrink-0 text-primary" aria-hidden />
          <span className="min-w-0 wrap-break-word">
            {text.checkName[0]}
            <b className="font-semibold">{upi.payeeName}</b>
            {text.checkName[1]}
          </span>
        </p>
        <details className="group border-t pt-1 md:hidden">
          <summary className="flex min-h-(--control) cursor-pointer list-none items-center gap-2 rounded-lg type-label text-primary [&::-webkit-details-marker]:hidden">
            <QrCode className="size-5 shrink-0" aria-hidden />
            <span className="grow">{text.otherPhone}</span>
            <ChevronDown
              className="size-5 shrink-0 group-open:rotate-180"
              aria-hidden
            />
          </summary>
          <div className="flex flex-col items-center gap-2 py-2">
            <UpiQrCode link={link} label={qrLabel} className="w-56" />
            <p className="text-center type-caption text-muted-foreground">
              {text.scan}
            </p>
          </div>
        </details>
      </div>
    </section>
  )
}
