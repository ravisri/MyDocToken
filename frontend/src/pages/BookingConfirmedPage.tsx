import { Navigate, useParams } from "react-router-dom"

import { useBooking } from "@/api/bookings"
import { BookingHeader } from "@/components/app/BookingHeader"
import { BookingMessage } from "@/components/app/BookingMessage"
import { BookingSummary } from "@/components/app/BookingSummary"
import { BookingTicket } from "@/components/app/BookingTicket"
import { PatientLayout } from "@/components/app/PatientLayout"
import { formatFee, getBookingRows } from "@/lib/booking-rows"
import { isFailed } from "@/lib/is-failed"
import { bookingConfirmedText } from "@/pages/booking-confirmed-text"
import { bookingText } from "@/pages/booking-text"
import { useLanguageStore } from "@/stores/language-store"

/** Stands in for P9 (token) until that page is built: shows the confirmed booking. */
export function BookingConfirmedPage() {
  const { bookingId = "" } = useParams()
  const language = useLanguageStore((state) => state.language)
  const text = bookingConfirmedText[language]
  const query = useBooking(bookingId)
  const booking = query.data

  if (booking?.status === "HELD") {
    return <Navigate to={`/bookings/${booking.id}/details`} replace />
  }
  if (booking?.status !== "CONFIRMED" && booking?.status !== "COMPLETED") {
    return (
      <BookingMessage
        section="bookings"
        booking={booking}
        error={query.error}
        hasFailed={isFailed(query)}
        onRetry={() => void query.refetch()}
      />
    )
  }

  const { doctor, clinic, patient, ref } = booking
  const fee = formatFee(booking.fee)

  return (
    <PatientLayout section="bookings">
      <BookingHeader
        title={text.title}
        subtitle={`${doctor.name}, ${clinic.name}`}
        backTo="/"
        backText={text.back}
        backLabel={text.backTo}
      />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 pt-5 pb-6 md:pt-8 md:pb-16">
        <BookingTicket booking={booking} />
        <BookingSummary
          title={bookingText[language].yourBooking}
          doctorName={doctor.name}
          detail={`${clinic.name} · ${fee}`}
          rows={[
            ...(patient ? [{ label: text.patient, value: patient.name }] : []),
            ...getBookingRows(booking, language),
            { label: text.bookingNumber, value: ref },
          ]}
        >
          <p className="type-label">{text.pay(fee)}</p>
        </BookingSummary>
      </main>
    </PatientLayout>
  )
}
