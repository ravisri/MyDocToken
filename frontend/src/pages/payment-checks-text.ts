import type { PaymentRejection } from "@shared/bookings"

import type { Language } from "@/stores/language-store"

const en = {
  title: "Payment checks",
  waitingCount: (count: number) => `${count} waiting, oldest first`,
  noneWaiting: "Nothing is waiting",
  refreshFailed: "Could not refresh. Check your internet.",

  loading: "Loading…",
  loadFailed: "Could not load the payments",
  checkInternet: "Check your internet and try again.",
  tryAgain: "Try again",

  toCheck: "Payment to check",
  amount: "Amount",
  sentAgain: "Sent again",
  utr: "UTR number",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Could not copy. Type the number instead.",
  sameUtr: (ref: string, token: number, date: string) =>
    `The same UTR was sent for booking ${ref} (token ${token}, ${date}). One payment cannot pay for both.`,
  patient: "Patient",
  token: "Token",
  doctor: "Doctor",
  session: "Session",
  sent: "Sent",
  pictureAlt: "Payment screenshot sent by the patient",
  pictureFailed: "Could not load the screenshot.",
  fullSize: "View full size",
  newTab: "opens in a new tab",
  bankFirst: "Approve only after you see this payment in your bank app.",

  approve: "Approve",
  reject: "Reject",
  back: "Back",
  rejectPayment: "Reject payment",
  why: "Why do you reject it?",
  patientSees: "The patient sees this reason.",
  reasons: {
    UTR_NOT_FOUND: "UTR not found in the bank app",
    AMOUNT_DIFFERENT: "Amount is different",
    SCREENSHOT_UNCLEAR: "Screenshot is not clear",
  } as Record<PaymentRejection, string>,

  approved: (token: number) => `Approved. Token ${token} is confirmed.`,
  rejected: (name: string) =>
    `Rejected. ${name} can see why, and send it once more.`,
  rejectedAgain: (token: number) =>
    `Rejected. The seat of token ${token} is free again.`,
  undo: "Undo",
  saveFailed: "Could not save. Check your internet and try again.",
  undoFailed: "Could not undo. Check your internet and try again.",
  undoTooLate: "This can no longer be undone.",
  undoSeatTaken: "Could not undo: someone else has taken the seat.",
  alreadyChecked: "This payment was already checked",
  alreadyCheckedDetail: "Someone else at the clinic has answered it.",
  showNext: "Show what is waiting",

  allWaiting: "All waiting",
  find: "Find by UTR or name",
  nothingFound: "No waiting payment matches.",
  tokenNumber: (token: number) => `Token ${token}`,
  tokenAgain: (token: number) => `Token ${token}, sent again`,
  waiting: "Waiting",
  duration: (minutes: number) => {
    if (minutes < 60) return `${minutes} min`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours} h`
    const days = Math.floor(hours / 24)
    return days === 1 ? "1 day" : `${days} days`
  },

  allChecked: "All payments are checked",
  allCheckedDetail: "New ones show here by themselves.",
}

export type PaymentChecksText = typeof en

const te: PaymentChecksText = {
  title: "చెల్లింపుల తనిఖీ",
  waitingCount: (count) => `${count} వేచి ఉన్నాయి, పాతవి ముందు`,
  noneWaiting: "ఏవీ వేచి లేవు",
  refreshFailed: "మళ్లీ చూడలేకపోయాం. ఇంటర్నెట్ చూసుకోండి.",

  loading: "లోడ్ అవుతోంది…",
  loadFailed: "చెల్లింపులు లోడ్ కాలేదు",
  checkInternet: "ఇంటర్నెట్ చూసుకుని మళ్లీ ప్రయత్నించండి.",
  tryAgain: "మళ్లీ ప్రయత్నించండి",

  toCheck: "చూడాల్సిన చెల్లింపు",
  amount: "మొత్తం",
  sentAgain: "మళ్లీ పంపారు",
  utr: "UTR నంబర్",
  copy: "కాపీ",
  copied: "కాపీ అయింది",
  copyFailed: "కాపీ కాలేదు. నంబర్‌ను టైప్ చేయండి.",
  sameUtr: (ref, token, date) =>
    `ఇదే UTR బుకింగ్ ${ref} (టోకెన్ ${token}, ${date}) కోసం కూడా పంపారు. ఒకే చెల్లింపు రెండింటికీ సరిపోదు.`,
  patient: "పేషెంట్",
  token: "టోకెన్",
  doctor: "డాక్టర్",
  session: "సమయం",
  sent: "పంపిన సమయం",
  pictureAlt: "పేషెంట్ పంపిన చెల్లింపు స్క్రీన్‌షాట్",
  pictureFailed: "స్క్రీన్‌షాట్ లోడ్ కాలేదు.",
  fullSize: "పెద్దగా చూడండి",
  newTab: "కొత్త ట్యాబ్‌లో తెరుచుకుంటుంది",
  bankFirst: "మీ బ్యాంక్ యాప్‌లో ఈ చెల్లింపు కనిపించాకే అంగీకరించండి.",

  approve: "అంగీకరించండి",
  reject: "తిరస్కరించండి",
  back: "వెనక్కి",
  rejectPayment: "చెల్లింపు తిరస్కరించండి",
  why: "ఎందుకు తిరస్కరిస్తున్నారు?",
  patientSees: "ఈ కారణం పేషెంట్‌కు కనిపిస్తుంది.",
  reasons: {
    UTR_NOT_FOUND: "బ్యాంక్ యాప్‌లో UTR కనిపించలేదు",
    AMOUNT_DIFFERENT: "మొత్తం వేరేగా ఉంది",
    SCREENSHOT_UNCLEAR: "స్క్రీన్‌షాట్ స్పష్టంగా లేదు",
  },

  approved: (token) => `అంగీకరించారు. టోకెన్ ${token} ఖాయం అయింది.`,
  rejected: (name) => `తిరస్కరించారు. ${name} కారణం చూసి, మరోసారి పంపవచ్చు.`,
  rejectedAgain: (token) => `తిరస్కరించారు. టోకెన్ ${token} సీటు మళ్లీ ఖాళీ అయింది.`,
  undo: "రద్దు",
  saveFailed: "సేవ్ కాలేదు. ఇంటర్నెట్ చూసుకుని మళ్లీ ప్రయత్నించండి.",
  undoFailed: "వెనక్కి తీసుకోలేకపోయాం. ఇంటర్నెట్ చూసుకుని మళ్లీ ప్రయత్నించండి.",
  undoTooLate: "దీన్ని ఇక వెనక్కి తీసుకోలేరు.",
  undoSeatTaken: "వెనక్కి తీసుకోలేరు: ఆ సీటు వేరొకరు తీసుకున్నారు.",
  alreadyChecked: "ఈ చెల్లింపును ఇప్పటికే చూశారు",
  alreadyCheckedDetail: "క్లినిక్‌లో మరొకరు జవాబు ఇచ్చారు.",
  showNext: "వేచి ఉన్నవి చూడండి",

  allWaiting: "వేచి ఉన్నవన్నీ",
  find: "UTR లేదా పేరుతో వెతకండి",
  nothingFound: "సరిపోయే చెల్లింపు లేదు.",
  tokenNumber: (token) => `టోకెన్ ${token}`,
  tokenAgain: (token) => `టోకెన్ ${token}, మళ్లీ పంపారు`,
  waiting: "వేచి ఉన్న సమయం",
  duration: (minutes) => {
    if (minutes < 60) return `${minutes} నిమి`
    const hours = Math.floor(minutes / 60)
    return hours < 24 ? `${hours} గం` : `${Math.floor(hours / 24)} రోజులు`
  },

  allChecked: "అన్ని చెల్లింపులూ చూశారు",
  allCheckedDetail: "కొత్తవి ఇక్కడ తామే కనిపిస్తాయి.",
}

export const paymentChecksText: Record<Language, PaymentChecksText> = {
  en,
  te,
}
