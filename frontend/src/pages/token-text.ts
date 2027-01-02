import type { PaymentMode } from "@shared/doctors"

import type { Language } from "@/stores/language-store"

const en = {
  done: "Booking done",
  title: "Your token is confirmed",
  subtitle: "You can stay at home until it is almost your turn.",
  completedTitle: "Visit completed",

  yourToken: "Your token",
  tokenOf: (name: string) => `${name}’s token`,
  date: "Date",
  yourTurn: "Your turn",
  about: (time: string) => `About ${time}`,

  seeQueue: "See the live queue",
  leaveTitle: "When to leave home",
  leaveDetail: "The live queue shows when 3 people are ahead.",
  leaveLink: "See when to leave",

  nextTitle: "What to do next",
  stayHome: "Stay at home",
  queueStarts: (time: string) =>
    `The queue starts at ${time}. Watch it on your phone.`,
  queueStarted: (time: string) =>
    `The queue started at ${time}. Watch it on your phone.`,
  come: "Come a little before your turn",
  /** The day is left out when it is today. */
  comeDetail: (time: string, day?: string) =>
    `${day ? `${day}, about` : "About"} ${time}. The time is an estimate.`,
  comeNow: "Come to the clinic now",
  comeNowDetail: (time: string) => `Your turn was expected at about ${time}.`,
  showToken: (token: number) => `Show token ${token}`,
  showTokenAndPay: (token: number, fee: string) =>
    `Show token ${token} and pay ${fee}`,
  tellDesk: "Tell the reception desk you are here.",

  detailsTitle: "Booking details",
  confirmed: "Confirmed",
  completed: "Completed",
  patient: "Patient",
  session: "Session",
  fee: "Fee",
  payment: "Payment",
  paymentMode: {
    CLINIC: "Pay at clinic",
    UPI: "Paid by UPI",
  } as Record<PaymentMode, string>,
  bookingId: "Booking ID",

  save: "Save",
  share: "Share",
  saved: "Picture of your token saved",
  saveFailed: "Could not save the picture. Please try again.",
  copied: "Copied. You can paste it in a message.",
  shareFailed: "Could not share. Please try again.",
}

export type TokenText = typeof en

const te: TokenText = {
  done: "బుకింగ్ పూర్తయింది",
  title: "మీ టోకెన్ ఖరారైంది",
  subtitle: "మీ వంతు దగ్గరపడే వరకు ఇంట్లోనే ఉండవచ్చు.",
  completedTitle: "డాక్టర్‌ను కలవడం పూర్తయింది",

  yourToken: "మీ టోకెన్",
  tokenOf: (name) => `${name} టోకెన్`,
  date: "తేదీ",
  yourTurn: "మీ వంతు",
  about: (time) => `సుమారు ${time}`,

  seeQueue: "లైవ్ క్యూ చూడండి",
  leaveTitle: "ఎప్పుడు బయలుదేరాలి",
  leaveDetail: "మీ ముందు 3 మంది ఉన్నప్పుడు లైవ్ క్యూ చూపిస్తుంది.",
  leaveLink: "ఎప్పుడు బయలుదేరాలో చూడండి",

  nextTitle: "తర్వాత ఏం చేయాలి",
  stayHome: "ఇంట్లోనే ఉండండి",
  queueStarts: (time) => `క్యూ ${time} గంటలకు మొదలవుతుంది. మీ ఫోన్‌లో చూడండి.`,
  queueStarted: (time) => `క్యూ ${time} గంటలకు మొదలైంది. మీ ఫోన్‌లో చూడండి.`,
  come: "మీ వంతుకు కాస్త ముందు రండి",
  comeDetail: (time, day) =>
    `${day ? `${day}, ` : ""}సుమారు ${time}. ఇది అంచనా సమయం.`,
  comeNow: "ఇప్పుడే క్లినిక్‌కు రండి",
  comeNowDetail: (time) => `మీ వంతు సుమారు ${time} కి రావాల్సింది.`,
  showToken: (token) => `టోకెన్ ${token} చూపించండి`,
  showTokenAndPay: (token, fee) => `టోకెన్ ${token} చూపించి ${fee} చెల్లించండి`,
  tellDesk: "మీరు వచ్చారని రిసెప్షన్‌లో చెప్పండి.",

  detailsTitle: "బుకింగ్ వివరాలు",
  confirmed: "ఖరారైంది",
  completed: "పూర్తయింది",
  patient: "పేషెంట్",
  session: "సమయం",
  fee: "ఫీజు",
  payment: "చెల్లింపు",
  paymentMode: {
    CLINIC: "క్లినిక్‌లో చెల్లించండి",
    UPI: "UPI తో చెల్లించారు",
  },
  bookingId: "బుకింగ్ ID",

  save: "సేవ్",
  share: "షేర్",
  saved: "మీ టోకెన్ చిత్రం సేవ్ అయింది",
  saveFailed: "చిత్రం సేవ్ కాలేదు. మళ్లీ ప్రయత్నించండి.",
  copied: "కాపీ అయింది. మెసేజ్‌లో పేస్ట్ చేయవచ్చు.",
  shareFailed: "షేర్ కాలేదు. మళ్లీ ప్రయత్నించండి.",
}

export const tokenText: Record<Language, TokenText> = { en, te }
