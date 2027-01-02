import type { Language } from "@/stores/language-store"

const en = {
  back: "Date and session",
  backTo: "Back to date and session",

  released: "Your seat was released",
  releasedDetail:
    "A seat is held for 10 minutes, or until you choose another session.",
  chooseAgain: "Choose again",

  cancelled: "This booking was cancelled",
  cancelledDetail: "You can book a new token at any time.",

  checking: "The clinic is checking your payment",
  checkingDetail:
    "Your seat is safe until they reply. Your token shows on Home after they confirm it.",
  home: "Home",
  goHome: "Go to Home",

  loading: "Loading…",
  notFound: "We could not find this booking",
  notFoundDetail:
    "The link may be wrong, or the booking belongs to someone else.",
  seeDoctors: "See all doctors",
  loadFailed: "Could not load your booking",
  checkInternet: "Check your internet and try again.",
  tryAgain: "Try again",
}

export type BookingMessageText = typeof en

const te: BookingMessageText = {
  back: "తేదీ, సమయం",
  backTo: "తేదీ, సమయానికి వెళ్లండి",

  released: "మీ సీటు ఇప్పుడు మీకు లేదు",
  releasedDetail: "సీటును 10 నిమిషాలు, లేదా మీరు వేరే సమయం ఎంచుకునే వరకు ఉంచుతాం.",
  chooseAgain: "మళ్లీ ఎంచుకోండి",

  cancelled: "ఈ బుకింగ్ రద్దయింది",
  cancelledDetail: "మీరు ఎప్పుడైనా కొత్త టోకెన్ తీసుకోవచ్చు.",

  checking: "క్లినిక్ మీ చెల్లింపును చూస్తోంది",
  checkingDetail:
    "వారు జవాబు ఇచ్చే వరకు మీ సీటు భద్రంగా ఉంటుంది. వారు ఖాయం చేశాక మీ టోకెన్ హోమ్‌లో కనిపిస్తుంది.",
  home: "హోమ్",
  goHome: "హోమ్‌కు వెళ్లండి",

  loading: "లోడ్ అవుతోంది…",
  notFound: "ఈ బుకింగ్ దొరకలేదు",
  notFoundDetail: "లింక్ తప్పు కావచ్చు, లేదా ఈ బుకింగ్ వేరొకరిది కావచ్చు.",
  seeDoctors: "డాక్టర్లందరినీ చూడండి",
  loadFailed: "మీ బుకింగ్ లోడ్ కాలేదు",
  checkInternet: "ఇంటర్నెట్ చూసుకుని మళ్లీ ప్రయత్నించండి.",
  tryAgain: "మళ్లీ ప్రయత్నించండి",
}

export const bookingMessageText: Record<Language, BookingMessageText> = {
  en,
  te,
}
