import type { Booking } from "@shared/bookings"

/**
 * This booking belongs on P8. An expired one only if the patient came as far as paying:
 * then they may have paid, and can still send the proof. A released one only if the clinic
 * did not accept the payment.
 */
export function hasPaymentStatus({
  status,
  paymentMode,
  patient,
  payment,
}: Booking): boolean {
  if (status === "PAYMENT_PENDING" || status === "PAYMENT_REJECTED") return true
  if (status === "RELEASED") return payment !== null
  return status === "EXPIRED" && paymentMode === "UPI" && patient !== null
}

/** P7 is open without the timer: once more after a rejection, or after the time has ended. */
export function canSendProofAgain(booking: Booking): boolean {
  if (booking.status === "PAYMENT_REJECTED") return true
  return hasPaymentStatus(booking) && booking.payment === null
}

/** The token is still kept for this patient. */
export function isSeatKept({ status }: Booking): boolean {
  return status !== "EXPIRED" && status !== "RELEASED"
}

/** The clinic can answer, or take its answer back, at any moment. */
export function isPaymentOpen({ status }: Booking): boolean {
  return status === "PAYMENT_PENDING" || status === "PAYMENT_REJECTED"
}

export function toPaymentStatusPath({ id }: Booking): string {
  return `/bookings/${id}/payment`
}
