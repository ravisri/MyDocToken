import type { SessionType } from "@shared/doctors"

import type { Language } from "@/stores/language-store"

const en = {
  title: "Your queue",
  /** Goes before "6–9 pm". */
  dayPart: { MORNING: "Morning, ", EVENING: "Evening, " } as Record<
    SessionType,
    string
  >,
  seen: (count: number) => `${count} seen`,
  updated: (time: string) => `Updated ${time}`,
  refreshFailed: "Could not refresh. Check your internet.",
  session: "Session",

  loading: "Loading…",
  loadFailed: "Could not load your queue",
  checkInternet: "Check your internet and try again.",
  tryAgain: "Try again",
  notToday: "This session is not today",
  showToday: "Show today’s queue",
  noSessions: "You have no session today",
  noSessionsDetail: "Your queue opens on the next day with a session.",
  notLinked: "Your account is not linked to a doctor yet",
  notLinkedDetail: "Ask the clinic to link it. Then your queue opens here.",

  withYou: "With you now",
  emergency: "Emergency",
  newPatient: "New patient",
  noName: "Name not given",
  detailsLater: "Reception adds the details",
  age: (age: number) => `Age ${age}`,
  problem: "Problem",
  problemLater: "Not added yet",
  noProblem: "Not given",
  lastVisit: "Last visit",
  firstVisit: "First visit",
  notKnown: "Not known",
  openVisit: "Open visit record",

  nobodyWithYou: "No patient with you",
  tapNext: "Tap Next patient when you are ready.",
  nobodyWaiting: "No one is waiting",
  notArrivedYet: (count: number) =>
    count === 1
      ? "1 patient has not arrived yet."
      : `${count} patients have not arrived yet.`,
  noMoreTokens: "No one else has a token for this session.",

  nextPatient: "Next patient",
  finishAndCall: (current: string, next: string) =>
    `Finish ${current}, call ${next}`,
  call: (next: string, name: string) => `Call ${next}, ${name}`,
  completeVisit: "Complete visit",
  complete: "Complete",
  skip: "Skip",
  whoIsEmergency: "Who is the emergency?",
  currentWaits: (token: string) =>
    `Token ${token} waits, and is called again next.`,
  calledNow: "The patient you pick is called now.",
  newWithoutToken: "New patient, no token",
  goBack: "Go back",

  waiting: "Waiting",
  next: "Next",
  noOneWaiting: "No one is waiting.",
  skipped: "Skipped",
  notBack: "Not back yet",
  skippedDetail:
    "When they come back, reception adds them after 2 more patients.",
  notArrived: "Not arrived",
  notArrivedDetail: (tokens: string, count: number) =>
    count === 1
      ? `Token ${tokens}. They join the queue when reception checks them in.`
      : `Tokens ${tokens}. They join the queue when reception checks them in.`,

  completed: (token: string) => `Token ${token} is complete.`,
  wasSkipped: (token: string) => `Token ${token} is skipped.`,
  called: (token: string) => `Token ${token} is called.`,
  calledFirst: (token: string) => `Token ${token} is called first.`,
  undo: "Undo",
  saveFailed: "Could not save. Check your internet and try again.",
  changed: "The queue has just changed. Check it and press again.",
  undoFailed: "Could not undo. Check your internet and try again.",
  undoTooLate: "This can no longer be undone.",
}

export type DoctorQueueText = typeof en

export const doctorQueueText: Record<Language, DoctorQueueText> = {
  en,
  te: {
    title: "మీ క్యూ",
    // The Telugu time already says it.
    dayPart: { MORNING: "", EVENING: "" },
    seen: (count) => `${count} మందిని చూశారు`,
    updated: (time) => `${time}కి అప్‌డేట్ అయింది`,
    refreshFailed: "రిఫ్రెష్ కాలేదు. మీ ఇంటర్నెట్ చూడండి.",
    session: "సెషన్",

    loading: "లోడ్ అవుతోంది…",
    loadFailed: "మీ క్యూ లోడ్ కాలేదు",
    checkInternet: "మీ ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.",
    tryAgain: "మళ్లీ ప్రయత్నించండి",
    notToday: "ఇది ఈ రోజు సెషన్ కాదు",
    showToday: "ఈ రోజు క్యూ చూపించండి",
    noSessions: "ఈ రోజు మీకు సెషన్ లేదు",
    noSessionsDetail: "మీ సెషన్ ఉన్న రోజు క్యూ ఇక్కడ కనిపిస్తుంది.",
    notLinked: "మీ ఖాతా ఇంకా డాక్టర్‌కు లింక్ కాలేదు",
    notLinkedDetail: "లింక్ చేయమని క్లినిక్‌ను అడగండి. తర్వాత మీ క్యూ ఇక్కడ కనిపిస్తుంది.",

    withYou: "ఇప్పుడు మీ దగ్గర",
    emergency: "ఎమర్జెన్సీ",
    newPatient: "కొత్త పేషెంట్",
    noName: "పేరు ఇవ్వలేదు",
    detailsLater: "వివరాలు రిసెప్షన్ చేరుస్తుంది",
    age: (age) => `వయసు ${age}`,
    problem: "సమస్య",
    problemLater: "ఇంకా చేర్చలేదు",
    noProblem: "చెప్పలేదు",
    lastVisit: "గత విజిట్",
    firstVisit: "మొదటి విజిట్",
    notKnown: "తెలియదు",
    openVisit: "విజిట్ రికార్డు తెరవండి",

    nobodyWithYou: "మీ దగ్గర పేషెంట్ లేరు",
    tapNext: "మీరు సిద్ధంగా ఉన్నప్పుడు తర్వాతి పేషెంట్ నొక్కండి.",
    nobodyWaiting: "ఎవరూ వేచి లేరు",
    notArrivedYet: (count) => `${count} మంది ఇంకా రాలేదు.`,
    noMoreTokens: "ఈ సెషన్‌కు ఇంకెవరికీ టోకెన్ లేదు.",

    nextPatient: "తర్వాతి పేషెంట్",
    finishAndCall: (current, next) => `${current} పూర్తి, ${next} పిలవండి`,
    call: (next, name) => `${next} పిలవండి, ${name}`,
    completeVisit: "విజిట్ పూర్తి చేయండి",
    complete: "పూర్తి",
    skip: "దాటవేయండి",
    whoIsEmergency: "ఎమర్జెన్సీ ఎవరికి?",
    currentWaits: (token) => `టోకెన్ ${token} వేచి ఉంటారు, తర్వాత మళ్లీ వారినే పిలుస్తారు.`,
    calledNow: "మీరు ఎంచుకున్న పేషెంట్‌ను ఇప్పుడే పిలుస్తారు.",
    newWithoutToken: "కొత్త పేషెంట్, టోకెన్ లేదు",
    goBack: "వెనక్కి",

    waiting: "వేచి ఉన్నారు",
    next: "తర్వాత",
    noOneWaiting: "ఎవరూ వేచి లేరు.",
    skipped: "దాటవేశారు",
    notBack: "ఇంకా తిరిగి రాలేదు",
    skippedDetail: "వారు తిరిగి వస్తే, రిసెప్షన్ మరో 2 పేషెంట్ల తర్వాత చేరుస్తుంది.",
    notArrived: "ఇంకా రాలేదు",
    notArrivedDetail: (tokens) => `టోకెన్ ${tokens}. రిసెప్షన్ చెక్ ఇన్ చేశాక క్యూలో చేరతారు.`,

    completed: (token) => `టోకెన్ ${token} పూర్తయింది.`,
    wasSkipped: (token) => `టోకెన్ ${token} దాటవేశారు.`,
    called: (token) => `టోకెన్ ${token}ను పిలిచారు.`,
    calledFirst: (token) => `టోకెన్ ${token}ను ముందుగా పిలిచారు.`,
    undo: "రద్దు చేయండి",
    saveFailed: "సేవ్ కాలేదు. మీ ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.",
    changed: "క్యూ ఇప్పుడే మారింది. చూసి మళ్లీ నొక్కండి.",
    undoFailed: "రద్దు కాలేదు. మీ ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.",
    undoTooLate: "దీన్ని ఇక రద్దు చేయలేరు.",
  },
}
