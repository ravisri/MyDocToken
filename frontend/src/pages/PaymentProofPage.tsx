import { cn } from "cn"
import { Link, useParams } from "react-router-dom"

import { appButtonSizes } from "@/components/app/AppButton"
import { BookingHeader } from "@/components/app/BookingHeader"
import { MessageCard } from "@/components/app/MessageCard"
import { PatientLayout } from "@/components/app/PatientLayout"
import { buttonVariants } from "@/components/ui/button"
import { paymentText } from "@/pages/payment-text"
import { useLanguageStore } from "@/stores/language-store"

/** Stands in for P7 until it is built. Real patients cannot get here: UPI booking is off. */
export function PaymentProofPage() {
  const { bookingId = "" } = useParams()
  const text = paymentText[useLanguageStore((state) => state.language)]
  const paymentPath = `/bookings/${encodeURIComponent(bookingId)}/pay`

  return (
    <PatientLayout section="home">
      <BookingHeader
        title={text.proofTitle}
        step={4}
        paymentMode="UPI"
        backTo={paymentPath}
        backText={text.proofBack}
        backLabel={text.proofBackTo}
      />
      <main className="mx-auto max-w-xl px-4 pt-5 pb-6 md:pt-8 md:pb-16">
        <MessageCard title={text.proofSoon} detail={text.proofSoonDetail}>
          <Link
            to={paymentPath}
            className={cn(buttonVariants(), appButtonSizes.default)}
          >
            {text.proofBackTo}
          </Link>
        </MessageCard>
      </main>
    </PatientLayout>
  )
}
