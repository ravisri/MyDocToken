import type { Booking, PaymentRejection } from "@shared/bookings"

import type { Language } from "@/stores/language-store"

type Rejection = { message: string; advice: string }

const en = {
  status: "Payment status",
  token: "Token",
  pending: "Pending",
  rejected: "Rejected",
  expired: "Expired",

  pendingTitle: "The clinic is checking your payment",
  pendingDetail: "Your seat is safe until they reply.",
  rejectedTitle: "The clinic could not find your payment",
  /** When they found it, but something is wrong. */
  notAcceptedTitle: "The clinic could not accept your payment",
  rejectedDetail: "You can send the details one more time.",
  /** Rejected twice, or the second try did not come in time. */
  releasedTitle: "Your seat was released",
  releasedDetail: "The clinic could not accept your payment.",
  releasedAdvice:
    "If the money has left your account, call the clinic and tell them your UTR number. Do not pay again before that.",
  keptUntil: (time: string) => `Your seat is kept until ${time}.`,
  expiredTitle: "Your seat hold has ended",
  expiredDetail: "The 10 minutes are over.",
  noSeatTitle: "No seat is free now",
  noSeatDetail: "The clinic has your payment proof.",

  happening: "What is happening",
  proofSent: "Payment proof sent",
  clinicChecks: "Clinic checks its bank app",
  now: "Happening now",
  tokenConfirmed: "Token confirmed",
  keptToken: "Token kept for you",
  youGet: (token: number) => `You get token ${token}`,
  updatedAt: (time: string) => `Updated ${time}`,
  updatedNow: "Updated just now",
  refreshFailed: "Could not refresh. Check your internet.",
  refresh: "Refresh",

  closeTitle: "You can close this page",
  closeDetail: "Open Home at any time to see the reply.",

  messageTitle: "Message from the clinic",
  rejections: {
    UTR_NOT_FOUND: {
      message: "UTR not found in the bank app.",
      advice: "Open your UPI app, check the 12 digits and send them once more.",
    },
    AMOUNT_DIFFERENT: {
      message: "Amount is different.",
      advice:
        "Open your UPI app, find the payment for this fee and send its details.",
    },
    SCREENSHOT_UNCLEAR: {
      message: "Screenshot is not clear.",
      advice:
        "Open your UPI app, take a new screenshot and send the details once more.",
    },
  } as Record<PaymentRejection, Rejection>,
  sendAgain: "Send UTR once more",

  whatNext: "What do you want to do?",
  bookAgain: "Book again",
  alreadyPaid: "I have already paid",
  ifPaid:
    "If you paid, send the proof. You get a token if a seat is free, or your money back.",

  noSeatNext: "What you can do",
  askMoney: "Ask the clinic for your money back. Tell them your UTR number.",

  sentTitle: "What you sent",
  amount: "Amount",
  utr: "UTR number",
  screenshot: "Screenshot",
  added: "Added",
  paidTo: "Paid to",

  noReply: "No reply in 30 minutes?",
  noReplyDetail: "You can call the clinic.",
  needHelp: "Need help?",
  needHelpDetail: "Call the clinic and tell them your UTR number.",
  call: "Call the clinic",
}

export type PaymentStatusText = typeof en

const te: PaymentStatusText = {
  status: "చెల్లింపు స్థితి",
  token: "టోకెన్",
  pending: "చూస్తున్నారు",
  rejected: "అంగీకరించలేదు",
  expired: "సమయం ముగిసింది",

  pendingTitle: "క్లినిక్ మీ చెల్లింపును చూస్తోంది",
  pendingDetail: "వారు జవాబు ఇచ్చే వరకు మీ సీటు భద్రంగా ఉంటుంది.",
  rejectedTitle: "క్లినిక్‌కు మీ చెల్లింపు కనిపించలేదు",
  notAcceptedTitle: "క్లినిక్ మీ చెల్లింపును అంగీకరించలేదు",
  rejectedDetail: "మీరు వివరాలను మరోసారి పంపవచ్చు.",
  releasedTitle: "మీ సీటు ఇప్పుడు మీకు లేదు",
  releasedDetail: "క్లినిక్ మీ చెల్లింపును అంగీకరించలేదు.",
  releasedAdvice:
    "మీ ఖాతా నుంచి డబ్బు వెళ్లి ఉంటే, క్లినిక్‌కు కాల్ చేసి మీ UTR నంబర్ చెప్పండి. అంతకు ముందు మళ్లీ చెల్లించకండి.",
  keptUntil: (time) => `మీ సీటు ${time} వరకు ఉంటుంది.`,
  expiredTitle: "మీ సీటు ఉంచిన సమయం ముగిసింది",
  expiredDetail: "10 నిమిషాలు అయిపోయాయి.",
  noSeatTitle: "ఇప్పుడు సీటు ఖాళీ లేదు",
  noSeatDetail: "మీ చెల్లింపు రుజువు క్లినిక్ దగ్గర ఉంది.",

  happening: "ఏం జరుగుతోంది",
  proofSent: "చెల్లింపు రుజువు పంపారు",
  clinicChecks: "క్లినిక్ తన బ్యాంక్ యాప్‌లో చూస్తుంది",
  now: "ఇప్పుడు జరుగుతోంది",
  tokenConfirmed: "టోకెన్ ఖాయం",
  keptToken: "మీ కోసం ఉంచిన టోకెన్",
  youGet: (token) => `మీకు టోకెన్ ${token} వస్తుంది`,
  updatedAt: (time) => `${time}కి చూశాం`,
  updatedNow: "ఇప్పుడే చూశాం",
  refreshFailed: "మళ్లీ చూడలేకపోయాం. ఇంటర్నెట్ చూసుకోండి.",
  refresh: "మళ్లీ చూడండి",

  closeTitle: "మీరు ఈ పేజీ మూసివేయవచ్చు",
  closeDetail: "జవాబు కోసం ఎప్పుడైనా హోమ్ తెరవండి.",

  messageTitle: "క్లినిక్ నుండి సందేశం",
  rejections: {
    UTR_NOT_FOUND: {
      message: "బ్యాంక్ యాప్‌లో ఈ UTR కనిపించలేదు.",
      advice: "మీ UPI యాప్ తెరిచి, 12 అంకెలు చూసి, మరోసారి పంపండి.",
    },
    AMOUNT_DIFFERENT: {
      message: "మొత్తం వేరేగా ఉంది.",
      advice: "మీ UPI యాప్ తెరిచి, ఈ ఫీజు చెల్లింపును చూసి, దాని వివరాలు పంపండి.",
    },
    SCREENSHOT_UNCLEAR: {
      message: "స్క్రీన్‌షాట్ స్పష్టంగా లేదు.",
      advice: "మీ UPI యాప్ తెరిచి, కొత్త స్క్రీన్‌షాట్ తీసి, వివరాలు మరోసారి పంపండి.",
    },
  },
  sendAgain: "UTR మరోసారి పంపండి",

  whatNext: "మీరు ఏం చేయాలనుకుంటున్నారు?",
  bookAgain: "మళ్లీ బుక్ చేయండి",
  alreadyPaid: "ఇప్పటికే చెల్లించాను",
  ifPaid:
    "మీరు చెల్లించి ఉంటే, రుజువు పంపండి. సీటు ఖాళీ ఉంటే టోకెన్ వస్తుంది, లేదంటే మీ డబ్బు తిరిగి వస్తుంది.",

  noSeatNext: "మీరు ఏం చేయవచ్చు",
  askMoney: "మీ డబ్బు తిరిగి ఇవ్వమని క్లినిక్‌ను అడగండి. మీ UTR నంబర్ చెప్పండి.",

  sentTitle: "మీరు పంపినవి",
  amount: "మొత్తం",
  utr: "UTR నంబర్",
  screenshot: "స్క్రీన్‌షాట్",
  added: "జోడించారు",
  paidTo: "ఎవరికి చెల్లించారు",

  noReply: "30 నిమిషాల్లో జవాబు రాలేదా?",
  noReplyDetail: "మీరు క్లినిక్‌కు కాల్ చేయవచ్చు.",
  needHelp: "సహాయం కావాలా?",
  needHelpDetail: "క్లినిక్‌కు కాల్ చేసి మీ UTR నంబర్ చెప్పండి.",
  call: "క్లినిక్‌కు కాల్ చేయండి",
}

export const paymentStatusText: Record<Language, PaymentStatusText> = { en, te }

/** The title of P8, also shown on Home. */
export function getStatusTitle(
  { status, payment }: Booking,
  text: PaymentStatusText
): string {
  if (status === "PAYMENT_PENDING") return text.pendingTitle
  if (status === "PAYMENT_REJECTED") {
    const isFound =
      payment?.rejection === "AMOUNT_DIFFERENT" ||
      payment?.rejection === "SCREENSHOT_UNCLEAR"
    return isFound ? text.notAcceptedTitle : text.rejectedTitle
  }
  if (status === "RELEASED") return text.releasedTitle
  return payment ? text.noSeatTitle : text.expiredTitle
}
