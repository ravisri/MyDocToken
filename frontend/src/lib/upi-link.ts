import type { Booking } from "@shared/bookings"

/**
 * Opens a UPI app with everything filled in. The QR code holds the same link.
 * It follows the UPI standard, so every UPI app understands it.
 */
export function getUpiLink(
  { id, payeeName }: NonNullable<Booking["upi"]>,
  { fee, ref }: Booking
): string {
  // Not URLSearchParams: it writes spaces as "+", which some apps show in the name.
  const params = {
    pa: id,
    pn: payeeName,
    am: fee.toFixed(2),
    cu: "INR",
    // The note, so the clinic can find the booking in its bank app.
    tn: ref,
  }
  const query = Object.entries(params)
    // Some apps do not understand "%40" in the UPI ID.
    .map(
      ([key, value]) =>
        `${key}=${encodeURIComponent(value).replace("%40", "@")}`
    )
    .join("&")
  return `upi://pay?${query}`
}
