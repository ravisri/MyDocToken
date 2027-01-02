import { VISIT_LIMITS } from "@shared/visits"

import type { Language } from "@/stores/language-store"

const { min, max } = VISIT_LIMITS.weightKg

const en = {
  title: "Visit record",
  queue: "Your queue",
  back: "Back to your queue",
  seeQueue: "Go to your queue",

  loading: "Loading…",
  loadFailed: "Could not load this visit",
  checkInternet: "Check your internet and try again.",
  tryAgain: "Try again",
  notFound: "We could not find this visit",
  notFoundDetail: "It may be cancelled, or the link is wrong.",
  notYours: "This is not your patient",
  notYoursDetail: "You can open the visits of your own sessions.",

  patient: "Patient",
  withYou: "With you now",
  seen: "Seen",
  token: "Token",
  patientNote: (note: string) => `Patient’s note: ${note}`,

  today: "Today’s visit",
  visitOn: (date: string) => `Visit on ${date}`,
  optional: "Optional",
  weight: "Weight",
  weightInKg: "Weight in kilograms",
  kg: "kg",
  lastWeight: (weight: number, date: string) =>
    `Last time ${weight} kg, on ${date}`,
  noLastWeight: "No weight last time",
  bp: "Blood pressure (BP)",
  bpUpper: "BP, upper number",
  bpLower: "BP, lower number",
  upper: "Upper",
  lower: "Lower",
  lastBp: (bp: string, date: string) => `Last time ${bp}, on ${date}`,
  noLastBp: "No BP last time",
  notes: "Notes",
  notesExample: "What you found and what you advised",
  tapToAdd: "Tap to add to the notes",
  quickNotesLabel: "Quick notes",
  quickNotes: [
    "Fever",
    "Cough",
    "Cold",
    "Rest and fluids",
    "Come back in 3 days",
  ],

  checkWeight: `Check the weight. Use a number from ${min} to ${max}.`,
  addBothBp: "Add both BP numbers.",
  checkBp: "Check the BP numbers.",
  upperMustBeHigher: "The upper number must be higher.",
  addSomething: "Add weight, BP or a note first.",
  notesTooLong: `The notes are too long. Use up to ${VISIT_LIMITS.notes} letters.`,

  save: "Save",
  saveAndCall: (token: string) => `Save and call ${token}`,
  saveAndCallNext: "Save and call next",
  saveAndComplete: "Save and complete",
  finishesVisit: "Finishes the visit",
  savedAt: (time: string) => `Saved at ${time}`,
  saveFailed: "Could not save. Check your internet and try again.",
  cannotSave: "This record can no longer be changed.",
  callFailed:
    "The record is saved, but the visit is not finished. Check your internet and try again.",
  queueChanged:
    "The record is saved, but the queue has just changed. Check the button and press again.",
  queueFailed:
    "Your queue could not load, so you cannot call the next patient. You can still save.",
  leaveUnsaved: "Your changes are not saved. Leave this page?",

  dayIsOver: "A record can be changed only on the day of the visit.",
  notWithYou: "You can write here when this patient is with you.",
  noRecord: "No record saved",

  pastVisits: "Past visits",
  firstVisit: "First visit at this clinic.",
  notKnown: "Not known. Reception adds the patient’s details.",
  pastWeight: (weight: number) => `Weight ${weight} kg`,
  pastBp: (bp: string) => `BP ${bp}`,

  recordSaved: "Record saved",
  completed: (token: string) => `Token ${token} is complete.`,
  called: (token: string, name: string) =>
    `Token ${token}, ${name}, is called.`,
  byMistake: "Pressed by mistake?",
  undo: "Undo",
  undoFailed: "Could not undo. Check your internet and try again.",
  undoTooLate: "This can no longer be undone.",
}

export type VisitRecordText = typeof en

export const visitRecordText: Record<Language, VisitRecordText> = {
  en,
  te: {
    title: "విజిట్ రికార్డు",
    queue: "మీ క్యూ",
    back: "మీ క్యూకు తిరిగి వెళ్లండి",
    seeQueue: "మీ క్యూకు వెళ్లండి",

    loading: "లోడ్ అవుతోంది…",
    loadFailed: "ఈ విజిట్ లోడ్ కాలేదు",
    checkInternet: "మీ ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.",
    tryAgain: "మళ్లీ ప్రయత్నించండి",
    notFound: "ఈ విజిట్ కనిపించలేదు",
    notFoundDetail: "ఇది రద్దయి ఉండవచ్చు, లేదా లింక్ తప్పు.",
    notYours: "వీరు మీ పేషెంట్ కాదు",
    notYoursDetail: "మీ సెషన్ల విజిట్లను మాత్రమే తెరవగలరు.",

    patient: "పేషెంట్",
    withYou: "ఇప్పుడు మీ దగ్గర",
    seen: "చూశారు",
    token: "టోకెన్",
    patientNote: (note) => `పేషెంట్ రాసింది: ${note}`,

    today: "ఈ రోజు విజిట్",
    visitOn: (date) => `${date} విజిట్`,
    optional: "ఐచ్ఛికం",
    weight: "బరువు",
    weightInKg: "బరువు, కిలోలలో",
    kg: "కిలోలు",
    lastWeight: (weight, date) => `గతసారి ${weight} కిలోలు, ${date}`,
    noLastWeight: "గతసారి బరువు చూడలేదు",
    bp: "రక్తపోటు (BP)",
    bpUpper: "BP, పై సంఖ్య",
    bpLower: "BP, కింది సంఖ్య",
    upper: "పైది",
    lower: "కిందిది",
    lastBp: (bp, date) => `గతసారి ${bp}, ${date}`,
    noLastBp: "గతసారి BP చూడలేదు",
    notes: "నోట్స్",
    notesExample: "మీరు గమనించినది, ఇచ్చిన సలహా",
    tapToAdd: "నోట్స్‌లో చేర్చడానికి నొక్కండి",
    quickNotesLabel: "త్వరిత నోట్స్",
    quickNotes: ["జ్వరం", "దగ్గు", "జలుబు", "విశ్రాంతి, ద్రవాలు", "3 రోజుల్లో మళ్లీ రండి"],

    checkWeight: `బరువు సరిచూడండి. ${min} నుంచి ${max} వరకు సంఖ్య రాయండి.`,
    addBothBp: "రెండు BP సంఖ్యలు రాయండి.",
    checkBp: "BP సంఖ్యలు సరిచూడండి.",
    upperMustBeHigher: "పై సంఖ్య ఎక్కువగా ఉండాలి.",
    addSomething: "ముందు బరువు, BP లేదా నోట్ రాయండి.",
    notesTooLong: `నోట్స్ చాలా పొడవుగా ఉన్నాయి. ${VISIT_LIMITS.notes} అక్షరాల వరకు రాయండి.`,

    save: "సేవ్",
    saveAndCall: (token) => `సేవ్ చేసి ${token} పిలవండి`,
    saveAndCallNext: "సేవ్ చేసి తర్వాతి వారిని పిలవండి",
    saveAndComplete: "సేవ్ చేసి పూర్తి చేయండి",
    finishesVisit: "ఈ విజిట్ పూర్తవుతుంది",
    savedAt: (time) => `${time}కి సేవ్ అయింది`,
    saveFailed: "సేవ్ కాలేదు. మీ ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.",
    cannotSave: "ఈ రికార్డును ఇక మార్చలేరు.",
    callFailed: "రికార్డు సేవ్ అయింది, కానీ విజిట్ పూర్తి కాలేదు. మీ ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.",
    queueChanged: "రికార్డు సేవ్ అయింది, కానీ క్యూ ఇప్పుడే మారింది. బటన్ చూసి మళ్లీ నొక్కండి.",
    queueFailed: "మీ క్యూ లోడ్ కాలేదు, కాబట్టి తర్వాతి పేషెంట్‌ను పిలవలేరు. రికార్డు సేవ్ చేయవచ్చు.",
    leaveUnsaved: "మీ మార్పులు సేవ్ కాలేదు. ఈ పేజీ నుంచి వెళ్లాలా?",

    dayIsOver: "విజిట్ రోజున మాత్రమే రికార్డును మార్చగలరు.",
    notWithYou: "ఈ పేషెంట్ మీ దగ్గర ఉన్నప్పుడు ఇక్కడ రాయవచ్చు.",
    noRecord: "రికార్డు సేవ్ చేయలేదు",

    pastVisits: "గత విజిట్లు",
    firstVisit: "ఈ క్లినిక్‌లో మొదటి విజిట్.",
    notKnown: "తెలియదు. పేషెంట్ వివరాలు రిసెప్షన్ చేరుస్తుంది.",
    pastWeight: (weight) => `బరువు ${weight} కిలోలు`,
    pastBp: (bp) => `BP ${bp}`,

    recordSaved: "రికార్డు సేవ్ అయింది",
    completed: (token) => `టోకెన్ ${token} పూర్తయింది.`,
    called: (token, name) => `టోకెన్ ${token}, ${name}ను పిలిచారు.`,
    byMistake: "పొరపాటున నొక్కారా?",
    undo: "రద్దు చేయండి",
    undoFailed: "రద్దు కాలేదు. మీ ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.",
    undoTooLate: "దీన్ని ఇక రద్దు చేయలేరు.",
  },
}
