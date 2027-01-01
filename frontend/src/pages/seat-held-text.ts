import type { Language } from "@/stores/language-store"

const en = {
  title: "Your seat is held",
  back: "Date and session",
  backTo: "Back to date and session",
  yourToken: "Your token",
  estimateNote: (day: string, session: string) =>
    `${day}, ${session}. The time is an estimate.`,
  heldFor: "Seat held for",
  pay: (fee: string) => `Pay ${fee} at the clinic`,
  nextStep:
    "The next step, patient details, is not ready yet. This seat is released when the time ends.",

  released: "Your seat was released",
  releasedDetail:
    "A seat is held for 10 minutes, or until you choose another session.",
  chooseAgain: "Choose again",

  loading: "Loading…",
  notFound: "We could not find this booking",
  notFoundDetail:
    "The link may be wrong, or the booking belongs to someone else.",
  seeDoctors: "See all doctors",
  loadFailed: "Could not load your booking",
  checkInternet: "Check your internet and try again.",
  tryAgain: "Try again",
}

export type SeatHeldText = typeof en

const te: SeatHeldText = {
  title: "మీ సీటు ఉంచాం",
  back: "తేదీ, సమయం",
  backTo: "తేదీ, సమయానికి వెళ్లండి",
  yourToken: "మీ టోకెన్",
  estimateNote: (day, session) => `${day}, ${session}. ఇది అంచనా సమయం.`,
  heldFor: "సీటు ఉంచే సమయం",
  pay: (fee) => `క్లినిక్‌లో ${fee} చెల్లించండి`,
  nextStep:
    "తర్వాతి దశ, పేషెంట్ వివరాలు, ఇంకా సిద్ధంగా లేదు. సమయం ముగిశాక ఈ సీటు ఇతరులకు ఇస్తాం.",

  released: "మీ సీటు ఇప్పుడు మీకు లేదు",
  releasedDetail: "సీటును 10 నిమిషాలు, లేదా మీరు వేరే సమయం ఎంచుకునే వరకు ఉంచుతాం.",
  chooseAgain: "మళ్లీ ఎంచుకోండి",

  loading: "లోడ్ అవుతోంది…",
  notFound: "ఈ బుకింగ్ దొరకలేదు",
  notFoundDetail: "లింక్ తప్పు కావచ్చు, లేదా ఈ బుకింగ్ వేరొకరిది కావచ్చు.",
  seeDoctors: "డాక్టర్లందరినీ చూడండి",
  loadFailed: "మీ బుకింగ్ లోడ్ కాలేదు",
  checkInternet: "ఇంటర్నెట్ చూసుకుని మళ్లీ ప్రయత్నించండి.",
  tryAgain: "మళ్లీ ప్రయత్నించండి",
}

export const seatHeldText: Record<Language, SeatHeldText> = { en, te }
