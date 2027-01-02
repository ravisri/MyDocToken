import type { Booking } from "@shared/bookings"

/**
 * This booking belongs on P8. An expired one only if the patient came as far as paying:
 * then they may have paid, and can still send the proof.
 */
export function hasPaymentStatus({
  status,
  paymentMode,
  patient,
}: Booking): boolean {
  if (status === "PAYMENT_PENDING" || status === "PAYMENT_REJECTED") return true
  return status === "EXPIRED" && paymentMode === "UPI" && patient !== null
}

/** P7 is open without the timer: once more after a rejection, or after the time has ended. */
export function canSendProofAgain(booking: Booking): boolean {
  if (booking.status === "PAYMENT_REJECTED") return true
  return hasPaymentStatus(booking) && booking.payment === null
}

export function toPaymentStatusPath({ id }: Booking): string {
  return `/bookings/${id}/payment`
}
