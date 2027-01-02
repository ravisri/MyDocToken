import type { SessionType } from "@shared/doctors"
import type { WalkInPayment } from "@shared/walk-ins"

import type { Language } from "@/stores/language-store"

const en = {
  title: "Add walk-in",
  back: "Back to today’s queue",
  /** Goes before "6–9 pm". */
  dayPart: { MORNING: "morning ", EVENING: "evening " } as Record<
    SessionType,
    string
  >,
  refreshFailed: "Could not refresh. Check your internet.",
  session: "Doctor and session",

  loading: "Loading…",
  loadFailed: "Could not load today’s sessions",
  checkInternet: "Check your internet and try again.",
  tryAgain: "Try again",
  notToday: "This session is not today",
  showToday: "Show today’s sessions",
  noSessions: "No doctor comes today",
  noSessionsDetail: "You can add walk-ins on a day with a session.",
  full: "No tokens are left",
  fullDetail: "All tokens of this session are given.",
  ended: "This session is over",
  endedDetail: "Walk-ins can be added until the session ends.",

  nextToken: "Next token",
  about: (time: string) => `About ${time}`,
  thisSession: { MORNING: "this morning", EVENING: "this evening" } as Record<
    SessionType,
    string
  >,
  tokensLeft: (count: number, session: string) =>
    `${count} ${count === 1 ? "token" : "tokens"} left ${session}`,
  given: (count: number, capacity: number) => `${count} of ${capacity} given`,

  patient: "Patient",
  phone: "Phone number",
  cameBefore: "Came before with this number",
  name: "Patient name",
  age: "Age",
  ageOf: (age: number) => `Age ${age}`,
  howToPay: (fee: string) => `How do they pay ${fee}?`,
  payment: { CASH: "Cash", UPI: "UPI", LATER: "Pay later" } as Record<
    WalkInPayment,
    string
  >,
  phoneError: "Type the 10-digit number.",
  notMobileError: "A mobile number starts with 6, 7, 8 or 9.",
  nameError: "Type the name.",
  ageError: "Type age.",
  ageRangeError: "0 to 120",
  paymentError: "Choose one.",

  giveToken: (token: number) => `Give token ${token}`,
  saving: "Saving…",
  saveFailed: "Could not save. Check your internet and try again.",
  alreadyInQueue: "This patient already has a token for this session.",
  seatTaken: "Someone else has just taken the last token.",

  tokenGiven: "Token given",
  tokenFor: (name: string) => `Token for ${name}`,
  checkedIn: "Checked in.",
  paid: {
    CASH: (fee: string) => `${fee} paid by cash.`,
    UPI: (fee: string) => `${fee} paid by UPI.`,
    LATER: (fee: string) => `${fee} is still due.`,
  } as Record<WalkInPayment, (fee: string) => string>,
  addAnother: "Add another",
  undo: "Undo",
  seeQueue: "See queue",
  undone: (token: number) => `Token ${token} was taken back.`,
  undoFailed: "Could not undo. Check your internet and try again.",
  undoTooLate: "This can no longer be undone.",
}

export type WalkInText = typeof en

export const walkInText: Record<Language, WalkInText> = {
  en,
  te: {
    title: "నేరుగా వచ్చినవారిని చేర్చండి",
    back: "ఈ రోజు క్యూకు వెళ్లండి",
    // The Telugu time already says it.
    dayPart: { MORNING: "", EVENING: "" },
    refreshFailed: "రిఫ్రెష్ కాలేదు. మీ ఇంటర్నెట్ చూడండి.",
    session: "డాక్టర్, సమయం",

    loading: "లోడ్ అవుతోంది…",
    loadFailed: "ఈ రోజు సెషన్‌లు లోడ్ కాలేదు",
    checkInternet: "మీ ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.",
    tryAgain: "మళ్లీ ప్రయత్నించండి",
    notToday: "ఇది ఈ రోజు సెషన్ కాదు",
    showToday: "ఈ రోజు సెషన్‌లు చూపించండి",
    noSessions: "ఈ రోజు డాక్టర్ రారు",
    noSessionsDetail: "డాక్టర్ వచ్చే రోజు ఇక్కడ పేషెంట్లను చేర్చవచ్చు.",
    full: "టోకెన్లు మిగల్లేదు",
    fullDetail: "ఈ సెషన్ టోకెన్లు అన్నీ ఇచ్చేశారు.",
    ended: "ఈ సెషన్ ముగిసింది",
    endedDetail: "సెషన్ ముగిసే వరకు మాత్రమే పేషెంట్లను చేర్చవచ్చు.",

    nextToken: "తర్వాతి టోకెన్",
    about: (time) => `సుమారు ${time}`,
    thisSession: { MORNING: "ఈ రోజు ఉదయం", EVENING: "ఈ రోజు సాయంత్రం" },
    tokensLeft: (count, session) =>
      count === 1
        ? `${session} 1 టోకెన్ ఉంది`
        : `${session} ${count} టోకెన్లు ఉన్నాయి`,
    given: (count, capacity) => `${capacity}లో ${count} ఇచ్చారు`,

    patient: "పేషెంట్",
    phone: "ఫోన్ నంబర్",
    cameBefore: "ఈ నంబర్‌తో ముందు వచ్చినవారు",
    name: "పేషెంట్ పేరు",
    age: "వయసు",
    ageOf: (age) => `వయసు ${age}`,
    howToPay: (fee) => `${fee} ఎలా చెల్లిస్తారు?`,
    payment: { CASH: "నగదు", UPI: "UPI", LATER: "తర్వాత" },
    phoneError: "10 అంకెల నంబర్ రాయండి.",
    notMobileError: "మొబైల్ నంబర్ 6, 7, 8 లేదా 9తో మొదలవుతుంది.",
    nameError: "పేరు రాయండి.",
    ageError: "వయసు రాయండి.",
    ageRangeError: "0 నుండి 120",
    paymentError: "ఒకటి ఎంచుకోండి.",

    giveToken: (token) => `టోకెన్ ${token} ఇవ్వండి`,
    saving: "సేవ్ చేస్తున్నాం…",
    saveFailed: "సేవ్ కాలేదు. మీ ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.",
    alreadyInQueue: "ఈ పేషెంట్‌కు ఈ సెషన్‌లో ఇప్పటికే టోకెన్ ఉంది.",
    seatTaken: "చివరి టోకెన్ ఇప్పుడే వేరొకరికి వెళ్లింది.",

    tokenGiven: "టోకెన్ ఇచ్చారు",
    tokenFor: (name) => `${name} టోకెన్`,
    checkedIn: "చెక్ ఇన్ అయ్యారు.",
    paid: {
      CASH: (fee) => `${fee} నగదుగా చెల్లించారు.`,
      UPI: (fee) => `${fee} UPI తో చెల్లించారు.`,
      LATER: (fee) => `${fee} ఇంకా బాకీ ఉంది.`,
    },
    addAnother: "మరొకరిని చేర్చండి",
    undo: "రద్దు చేయండి",
    seeQueue: "క్యూ చూడండి",
    undone: (token) => `టోకెన్ ${token} రద్దు అయింది.`,
    undoFailed: "రద్దు కాలేదు. మీ ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.",
    undoTooLate: "దీన్ని ఇక రద్దు చేయలేరు.",
  },
}
