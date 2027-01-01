import type { PaymentMode, SessionType } from "@shared/doctors"

import type { Language } from "@/stores/language-store"

const en = {
  title: "When do you want to come?",
  back: "Doctor profile",
  backTo: "Back to doctor profile",
  step: (step: number, total: number) => `Step ${step} of ${total}`,

  whichDay: "Which day?",
  laterDates: "Later dates",
  earlierDates: "Earlier dates",
  closed: "Closed",
  full: "Full",
  /** A session that is over, or too close to its end to book. */
  sessionOver: "Closed",

  whichSession: "Morning or evening?",
  session: { MORNING: "Morning", EVENING: "Evening" } as Record<
    SessionType,
    string
  >,
  tokensLeft: (count: number) =>
    count === 1 ? "1 token left" : `${count} tokens left`,

  yourToken: "Your token",
  nextToken: "Next token",
  about: (time: string) => `About ${time}`,
  estimateNote: "An estimate. The live queue shows changes.",
  /** P5 and P9: for a token the patient already has. */
  estimateFor: (day: string, session: string) =>
    `${day}, ${session}. The time is an estimate.`,

  yourBooking: "Your booking",
  date: "Date",
  sessionLabel: "Session",
  fee: "Fee",
  feeWithMode: (fee: string, mode: PaymentMode) =>
    mode === "CLINIC" ? `${fee}, pay at clinic` : `${fee}, pay by UPI`,
  continue: "Continue",
  holding: "Holding your seat…",
  holdNote: "Next, we hold your seat for 10 minutes",
  upiNote: "Booking is not open yet for clinics that take UPI",

  sessionFull: "The tokens for this session are finished. Choose another one.",
  sessionClosed: "Booking is closed for this session. Choose another one.",
  holdFailed: "Could not hold your seat. Check your internet and try again.",

  noTokens: "No tokens this week",
  noTokensDetail: "Please check again in a few days.",
  seeDoctor: "Back to the doctor",
  loading: "Loading…",
  notFound: "We could not find this doctor",
  notFoundDetail: "The link may be wrong, or the doctor has left the clinic.",
  seeDoctors: "See all doctors",
  loadFailed: "Could not load the dates",
  checkInternet: "Check your internet and try again.",
  tryAgain: "Try again",
}

export type BookingText = typeof en

const te: BookingText = {
  title: "మీరు ఎప్పుడు రావాలనుకుంటున్నారు?",
  back: "డాక్టర్ వివరాలు",
  backTo: "డాక్టర్ వివరాలకు వెళ్లండి",
  step: (step, total) => `${total} లో ${step}వ దశ`,

  whichDay: "ఏ రోజు?",
  laterDates: "తర్వాతి తేదీలు",
  earlierDates: "ముందు తేదీలు",
  closed: "సెలవు",
  full: "ఖాళీ లేదు",
  sessionOver: "ముగిసింది",

  whichSession: "ఉదయమా, సాయంత్రమా?",
  session: { MORNING: "ఉదయం", EVENING: "సాయంత్రం" },
  tokensLeft: (count) => (count === 1 ? "1 టోకెన్ ఉంది" : `${count} టోకెన్లు ఉన్నాయి`),

  yourToken: "మీ టోకెన్",
  nextToken: "తర్వాతి టోకెన్",
  about: (time) => `సుమారు ${time}`,
  estimateNote: "ఇది అంచనా మాత్రమే. మార్పులు లైవ్ క్యూలో కనిపిస్తాయి.",
  estimateFor: (day, session) => `${day}, ${session}. ఇది అంచనా సమయం.`,

  yourBooking: "మీ బుకింగ్",
  date: "తేదీ",
  sessionLabel: "సమయం",
  fee: "ఫీజు",
  feeWithMode: (fee, mode) =>
    mode === "CLINIC" ? `${fee}, క్లినిక్‌లో చెల్లించండి` : `${fee}, UPI తో చెల్లించండి`,
  continue: "కొనసాగించండి",
  holding: "మీ సీటు ఉంచుతున్నాం…",
  holdNote: "తర్వాత, మీ సీటును 10 నిమిషాలు ఉంచుతాం",
  upiNote: "UPI తీసుకునే క్లినిక్‌లకు బుకింగ్ ఇంకా మొదలు కాలేదు",

  sessionFull: "ఈ సమయానికి టోకెన్లు అయిపోయాయి. వేరే సమయం ఎంచుకోండి.",
  sessionClosed: "ఈ సమయానికి బుకింగ్ ముగిసింది. వేరే సమయం ఎంచుకోండి.",
  holdFailed: "మీ సీటు ఉంచలేకపోయాం. ఇంటర్నెట్ చూసుకుని మళ్లీ ప్రయత్నించండి.",

  noTokens: "ఈ వారం టోకెన్లు లేవు",
  noTokensDetail: "కొన్ని రోజుల తర్వాత మళ్లీ చూడండి.",
  seeDoctor: "డాక్టర్ వివరాలకు వెళ్లండి",
  loading: "లోడ్ అవుతోంది…",
  notFound: "ఈ డాక్టర్ వివరాలు దొరకలేదు",
  notFoundDetail: "లింక్ తప్పు కావచ్చు, లేదా డాక్టర్ క్లినిక్ మారి ఉండవచ్చు.",
  seeDoctors: "డాక్టర్లందరినీ చూడండి",
  loadFailed: "తేదీలు లోడ్ కాలేదు",
  checkInternet: "ఇంటర్నెట్ చూసుకుని మళ్లీ ప్రయత్నించండి.",
  tryAgain: "మళ్లీ ప్రయత్నించండి",
}

export const bookingText: Record<Language, BookingText> = { en, te }
