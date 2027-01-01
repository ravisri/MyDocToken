import type { Language } from "@/stores/language-store"

const en = {
  title: "Booking confirmed",
  back: "Home",
  backTo: "Back to home",
  patient: "Patient",
  bookingNumber: "Booking number",
  pay: (fee: string) => `Pay ${fee} at the clinic`,
}

export type BookingConfirmedText = typeof en

const te: BookingConfirmedText = {
  title: "బుకింగ్ ఖరారైంది",
  back: "హోమ్",
  backTo: "హోమ్‌కు వెళ్లండి",
  patient: "పేషెంట్",
  bookingNumber: "బుకింగ్ నంబర్",
  pay: (fee) => `క్లినిక్‌లో ${fee} చెల్లించండి`,
}

export const bookingConfirmedText: Record<Language, BookingConfirmedText> = {
  en,
  te,
}
