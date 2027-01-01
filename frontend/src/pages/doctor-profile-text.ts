import type { Specialization } from "@shared/doctors"

import type { Language } from "@/stores/language-store"

const specialistsEn: Record<Specialization, string> = {
  GENERAL: "General doctor",
  CHILDREN: "Children's doctor",
  WOMEN: "Women's doctor",
  SKIN: "Skin doctor",
  TEETH: "Dentist",
  EYES: "Eye doctor",
  BONES: "Bone doctor",
  ENT: "Ear, nose and throat doctor",
}

const specialistsTe: Record<Specialization, string> = {
  GENERAL: "సాధారణ డాక్టర్",
  CHILDREN: "పిల్లల డాక్టర్",
  WOMEN: "స్త్రీల డాక్టర్",
  SKIN: "చర్మ డాక్టర్",
  TEETH: "పళ్ళ డాక్టర్",
  EYES: "కంటి డాక్టర్",
  BONES: "ఎముకల డాక్టర్",
  ENT: "చెవి, ముక్కు, గొంతు డాక్టర్",
}

const en = {
  pageTitle: "Doctor profile",
  back: { home: "Home", doctors: "Doctor list" },
  backTo: { home: "Back to home", doctors: "Back to doctor list" },
  specialist: specialistsEn,
  verifiedClinic: "Verified clinic",
  payment: { CLINIC: "Pay at clinic", UPI: "Pay by UPI" },
  patients: (count: number) =>
    count === 1 ? "1 patient" : `${count} patients`,
  km: "km",
  fromYou: "From you",

  seatsTitle: "Tokens",
  updated: (time: string) => `Updated ${time}`,
  leftOf: (capacity: number) => `left of ${capacity}`,
  confirmed: (count: number) => `${count} confirmed`,
  paymentPending: (count: number) => `${count} payment pending`,
  held: (count: number) => `${count} being booked`,
  available: (count: number) => `${count} available`,
  fullToday: "Full today. This is the next open time.",
  noTokens: "No tokens this week",
  seatsFailed: "Could not load tokens",

  book: "Book a token",
  estimateNote: "You get an estimated time, not a fixed time",
  upiNote: "Booking is not open yet for clinics that take UPI",
  noTokensNote: "Please check again in a few days",

  timings: "Timings",
  openToday: "Open today",
  closedNow: "Closed for today",
  closedToday: "Closed today",
  session: { MORNING: "Morning", EVENING: "Evening" },
  closedOn: (days: string) => `Closed on ${days}`,
  noTimings: "No timings for this week",

  directions: "Get directions",
  newTab: "opens in a new tab",

  reviews: "What patients say",
  seeAll: "See all",
  showMore: "Show more",
  rating: (rating: number) => `${rating} of 5`,
  replied: (doctor: string) => `${doctor} replied`,
  noReviews: "No reviews yet",
  reviewsFailed: "Could not load reviews",
  moreReviewsFailed: "Could not load more reviews",

  loading: "Loading…",
  notFound: "We could not find this doctor",
  notFoundDetail: "The link may be wrong, or the doctor has left the clinic.",
  seeDoctors: "See all doctors",
  loadFailed: "Could not load this doctor",
  checkInternet: "Check your internet and try again.",
  tryAgain: "Try again",
}

export type DoctorProfileText = typeof en

const te: DoctorProfileText = {
  pageTitle: "డాక్టర్ వివరాలు",
  back: { home: "హోమ్", doctors: "డాక్టర్ల జాబితా" },
  backTo: {
    home: "హోమ్‌కు వెళ్లండి",
    doctors: "డాక్టర్ల జాబితాకు వెళ్లండి",
  },
  specialist: specialistsTe,
  verifiedClinic: "ధృవీకరించిన క్లినిక్",
  payment: { CLINIC: "క్లినిక్‌లో చెల్లించండి", UPI: "UPI తో చెల్లించండి" },
  patients: (count) => (count === 1 ? "1 పేషెంట్" : `${count} పేషెంట్లు`),
  km: "కి.మీ",
  fromYou: "మీ నుంచి",

  seatsTitle: "టోకెన్లు",
  updated: (time) => `అప్‌డేట్: ${time}`,
  leftOf: (capacity) => `ఖాళీ (మొత్తం ${capacity})`,
  confirmed: (count) => `${count} కన్ఫర్మ్`,
  paymentPending: (count) => `${count} పేమెంట్ పెండింగ్`,
  held: (count) => `${count} బుక్ అవుతున్నాయి`,
  available: (count) => `${count} ఖాళీ`,
  fullToday: "ఈ రోజు టోకెన్లు అయిపోయాయి. తర్వాత ఖాళీ ఉన్న సమయం ఇది.",
  noTokens: "ఈ వారం టోకెన్లు లేవు",
  seatsFailed: "టోకెన్ల వివరాలు లోడ్ కాలేదు",

  book: "టోకెన్ బుక్ చేయండి",
  estimateNote: "మీకు అంచనా సమయం ఇస్తాం, కచ్చితమైన సమయం కాదు",
  upiNote: "UPI తీసుకునే క్లినిక్‌లకు బుకింగ్ ఇంకా మొదలు కాలేదు",
  noTokensNote: "కొన్ని రోజుల తర్వాత మళ్లీ చూడండి",

  timings: "సమయాలు",
  openToday: "ఈ రోజు ఉంది",
  closedNow: "ఈ రోజుకు ముగిసింది",
  closedToday: "ఈ రోజు సెలవు",
  session: { MORNING: "ఉదయం", EVENING: "సాయంత్రం" },
  closedOn: (days) => `సెలవు: ${days}`,
  noTimings: "ఈ వారం సమయాలు లేవు",

  directions: "దారి చూపించండి",
  newTab: "కొత్త ట్యాబ్‌లో తెరుచుకుంటుంది",

  reviews: "పేషెంట్లు ఏమంటున్నారు",
  seeAll: "అన్నీ చూడండి",
  showMore: "మరిన్ని చూడండి",
  rating: (rating) => `5 కి ${rating}`,
  replied: (doctor) => `${doctor} సమాధానం`,
  noReviews: "ఇంకా రివ్యూలు లేవు",
  reviewsFailed: "రివ్యూలు లోడ్ కాలేదు",
  moreReviewsFailed: "మరిన్ని రివ్యూలు లోడ్ కాలేదు",

  loading: "లోడ్ అవుతోంది…",
  notFound: "ఈ డాక్టర్ వివరాలు దొరకలేదు",
  notFoundDetail: "లింక్ తప్పు కావచ్చు, లేదా డాక్టర్ క్లినిక్ మారి ఉండవచ్చు.",
  seeDoctors: "డాక్టర్లందరినీ చూడండి",
  loadFailed: "డాక్టర్ వివరాలు లోడ్ కాలేదు",
  checkInternet: "ఇంటర్నెట్ చూసుకుని మళ్లీ ప్రయత్నించండి.",
  tryAgain: "మళ్లీ ప్రయత్నించండి",
}

export const doctorProfileText: Record<Language, DoctorProfileText> = { en, te }
