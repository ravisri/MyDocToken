import type { SessionType } from "@shared/doctors"
import type { QueueAction } from "@shared/queue"

import type { Language } from "@/stores/language-store"

const en = {
  title: "Today’s queue",
  addWalkIn: "Add walk-in",
  /** Goes before "6–9 pm". */
  dayPart: { MORNING: "morning ", EVENING: "evening " } as Record<
    SessionType,
    string
  >,
  updated: (time: string) => `Updated ${time}`,
  refreshFailed: "Could not refresh. Check your internet.",
  session: "Doctor and session",

  loading: "Loading…",
  loadFailed: "Could not load the queue",
  checkInternet: "Check your internet and try again.",
  tryAgain: "Try again",
  notToday: "This session is not today",
  showToday: "Show today’s queue",
  noSessions: "No doctor comes today",
  noSessionsDetail: "The queue opens on the next day with a session.",
  noBookings: "No bookings yet",
  noBookingsDetail: "Patients appear here as soon as they have a token.",
  allSeen: "Everyone was seen",
  allSeenDetail: "No one else has a token for this session.",

  currentToken: "Current token",
  withDoctorNow: "With the doctor now",
  nobodyWithDoctor: "No one is with the doctor",
  next: "Next",
  nobodyNext: "None",
  waiting: "Waiting",
  notArrived: "Not arrived",
  seen: "Seen",

  show: "Show",
  filters: {
    all: "All",
    notArrived: "Not arrived",
    waiting: "Waiting",
    skipped: "Skipped",
  },
  find: "Find by token or name",
  findExample: "Token or name",
  nothingFound: "No patient matches. Try the token number.",
  filterEmpty: "No patients here right now.",

  columns: {
    token: "Token",
    patient: "Patient",
    status: "Status",
    payment: "Payment",
    turn: "Turn",
    action: "Action",
  },
  noName: "Name not given",
  age: (age: number) => `Age ${age}`,
  walkIn: "walk-in",
  /** An emergency was seen without a name. */
  addDetails: (token: string) => `${token} was an emergency. Add the details`,
  aboutTime: (time: string) => `about ${time}`,
  turnAbout: (time: string) => `About ${time}`,
  turnNow: "Now",
  turnLater: "Later",
  paid: "Paid",
  due: (fee: string) => `${fee} due`,

  withDoctor: "With doctor",
  checkedIn: "Checked in",
  skipped: "Skipped",
  noShow: "No-show",
  backAfter: (count: number) => `Back, after ${count} more`,
  backNext: "Back, next",

  actions: {
    "check-in": "Check in",
    "no-show": "No-show",
    return: "Patient is back",
  } as Record<QueueAction, string>,
  done: {
    "check-in": (name: string) => `${name} is checked in.`,
    "no-show": (name: string) => `${name} is marked no-show.`,
    return: (name: string) => `${name} is back in the queue.`,
  } as Record<QueueAction, (name: string) => string>,
  calledAfter: (name: string, count: number) =>
    `${name} is called after ${count} more.`,
  calledNext: (name: string) => `${name} is called next.`,
  undo: "Undo",
  saveFailed: "Could not save. Check your internet and try again.",
  changed: "Someone else has just changed this patient. The list is new now.",
  undoFailed: "Could not undo. Check your internet and try again.",
  undoTooLate: "This can no longer be undone.",
}

export type TodayQueueText = typeof en

export const todayQueueText: Record<Language, TodayQueueText> = {
  en,
  te: {
    title: "ఈ రోజు క్యూ",
    addWalkIn: "నేరుగా వచ్చినవారిని చేర్చండి",
    // The Telugu time already says it.
    dayPart: { MORNING: "", EVENING: "" },
    updated: (time) => `${time}కి అప్‌డేట్ అయింది`,
    refreshFailed: "రిఫ్రెష్ కాలేదు. మీ ఇంటర్నెట్ చూడండి.",
    session: "డాక్టర్, సమయం",

    loading: "లోడ్ అవుతోంది…",
    loadFailed: "క్యూ లోడ్ కాలేదు",
    checkInternet: "మీ ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.",
    tryAgain: "మళ్లీ ప్రయత్నించండి",
    notToday: "ఇది ఈ రోజు సెషన్ కాదు",
    showToday: "ఈ రోజు క్యూ చూపించండి",
    noSessions: "ఈ రోజు డాక్టర్ రారు",
    noSessionsDetail: "డాక్టర్ వచ్చే రోజు క్యూ ఇక్కడ కనిపిస్తుంది.",
    noBookings: "ఇంకా బుకింగ్‌లు లేవు",
    noBookingsDetail: "టోకెన్ రాగానే పేషెంట్లు ఇక్కడ కనిపిస్తారు.",
    allSeen: "అందరినీ చూశారు",
    allSeenDetail: "ఈ సెషన్‌కు ఇంకెవరికీ టోకెన్ లేదు.",

    currentToken: "ప్రస్తుత టోకెన్",
    withDoctorNow: "ఇప్పుడు డాక్టర్ దగ్గర",
    nobodyWithDoctor: "డాక్టర్ దగ్గర ఎవరూ లేరు",
    next: "తర్వాత",
    nobodyNext: "లేరు",
    waiting: "వేచి ఉన్నారు",
    notArrived: "ఇంకా రాలేదు",
    seen: "చూశారు",

    show: "చూపించండి",
    filters: {
      all: "అందరూ",
      notArrived: "ఇంకా రాలేదు",
      waiting: "వేచి ఉన్నారు",
      skipped: "దాటవేశారు",
    },
    find: "టోకెన్ లేదా పేరుతో వెతకండి",
    findExample: "టోకెన్ లేదా పేరు",
    nothingFound: "ఎవరూ దొరకలేదు. టోకెన్ నంబర్‌తో ప్రయత్నించండి.",
    filterEmpty: "ప్రస్తుతం ఇక్కడ ఎవరూ లేరు.",

    columns: {
      token: "టోకెన్",
      patient: "పేషెంట్",
      status: "స్థితి",
      payment: "చెల్లింపు",
      turn: "వంతు",
      action: "చర్య",
    },
    noName: "పేరు ఇవ్వలేదు",
    age: (age) => `వయసు ${age}`,
    walkIn: "నేరుగా వచ్చారు",
    addDetails: (token) => `${token} ఎమర్జెన్సీ పేషెంట్. వివరాలు చేర్చండి`,
    aboutTime: (time) => `సుమారు ${time}`,
    turnAbout: (time) => `సుమారు ${time}`,
    turnNow: "ఇప్పుడు",
    turnLater: "తర్వాత",
    paid: "చెల్లించారు",
    due: (fee) => `${fee} బాకీ`,

    withDoctor: "డాక్టర్ దగ్గర",
    checkedIn: "వచ్చారు",
    skipped: "దాటవేశారు",
    noShow: "రాలేదు",
    backAfter: (count) => `తిరిగి వచ్చారు, ${count} మంది తర్వాత`,
    backNext: "తిరిగి వచ్చారు, తర్వాత వీరే",

    actions: {
      "check-in": "చెక్ ఇన్",
      "no-show": "రాలేదు",
      return: "తిరిగి వచ్చారు",
    },
    done: {
      "check-in": (name) => `${name} చెక్ ఇన్ అయ్యారు.`,
      "no-show": (name) => `${name} రాలేదని గుర్తించారు.`,
      return: (name) => `${name} తిరిగి క్యూలో ఉన్నారు.`,
    },
    calledAfter: (name, count) => `${name}ను మరో ${count} మంది తర్వాత పిలుస్తారు.`,
    calledNext: (name) => `${name}ను తర్వాత పిలుస్తారు.`,
    undo: "రద్దు చేయండి",
    saveFailed: "సేవ్ కాలేదు. మీ ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.",
    changed: "వేరొకరు ఇప్పుడే మార్చారు. జాబితా ఇప్పుడు కొత్తది.",
    undoFailed: "రద్దు కాలేదు. మీ ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.",
    undoTooLate: "దీన్ని ఇక రద్దు చేయలేరు.",
  },
}
