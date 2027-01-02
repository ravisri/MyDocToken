import type { AdminClinicStatus } from "@shared/admin-clinics"

import type { ClinicFilterName } from "@/lib/clinic-filter"
import type { Language } from "@/stores/language-store"

const en = {
  title: "Clinics",
  loading: "Loading…",
  loadFailed: "Could not load the clinics",
  checkInternet: "Check your internet and try again.",
  refreshFailed: "Could not refresh. Check your internet.",
  tryAgain: "Try again",

  nothingToCheck: "Nothing to check.",
  toCheck: (count: number, oldestDays: number) => {
    const oldest =
      oldestDays === 0
        ? "today"
        : oldestDays === 1
          ? "yesterday"
          : `${oldestDays} days ago`
    return count === 1
      ? `1 to check. It came ${oldest}.`
      : `${count} to check. The oldest came ${oldest}.`
  },

  find: "Find by clinic, doctor or town",
  findExample: "Clinic, doctor or town",
  show: "Show clinics",
  filters: {
    all: "All",
    check: "To check",
    verified: "Verified",
    draft: "Draft",
    blocked: "Blocked",
  } as Record<ClinicFilterName, string>,
  found: (count: number) => (count === 1 ? "1 clinic" : `${count} clinics`),
  foundWaitingFirst: (count: number) =>
    `${count === 1 ? "1 clinic" : `${count} clinics`}, waiting first`,
  noMatch: "No clinic matches. Try a shorter word or choose All.",
  noClinics: "No clinics yet",
  noClinicsDetail: "A clinic appears here when its owner sends it.",

  columns: {
    clinic: "Clinic",
    doctor: "Doctor",
    status: "Status",
    details: "Details",
    action: "Action",
  },
  statuses: {
    TO_CHECK: "To check",
    VERIFIED: "Verified",
    DRAFT: "Draft",
    BLOCKED: "Blocked",
  } as Record<AdminClinicStatus, string>,
  andMore: (name: string, others: number) => `${name} and ${others} more`,
  sentToday: (time: string) => `Sent today, ${time}`,
  sent: (date: string) => `Sent ${date}`,
  waiting: (days: number) =>
    days === 1 ? "Waiting 1 day" : `Waiting ${days} days`,
  verifiedSince: (date: string) => `Since ${date}`,
  sentBack: "Sent back",
  sentBackOn: (date: string) => `Sent back ${date}`,
  blockedOn: (date: string) => `Blocked ${date}`,
  review: "Review",
  open: "Open",
}

export type AdminClinicsText = typeof en

const te: AdminClinicsText = {
  title: "క్లినిక్‌లు",
  loading: "లోడ్ అవుతోంది…",
  loadFailed: "క్లినిక్‌లు లోడ్ కాలేదు",
  checkInternet: "మీ ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.",
  refreshFailed: "రిఫ్రెష్ కాలేదు. మీ ఇంటర్నెట్ చూడండి.",
  tryAgain: "మళ్లీ ప్రయత్నించండి",

  nothingToCheck: "తనిఖీ చేయాల్సినవి లేవు.",
  toCheck: (count, oldestDays) => {
    const oldest =
      oldestDays === 0
        ? "ఈ రోజు"
        : oldestDays === 1
          ? "నిన్న"
          : `${oldestDays} రోజుల క్రితం`
    return count === 1
      ? `1 తనిఖీ చేయాలి. అది ${oldest} వచ్చింది.`
      : `${count} తనిఖీ చేయాలి. అన్నిటికంటే పాతది ${oldest} వచ్చింది.`
  },

  find: "క్లినిక్, డాక్టర్ లేదా ఊరి పేరుతో వెతకండి",
  findExample: "క్లినిక్, డాక్టర్ లేదా ఊరు",
  show: "చూపించాల్సిన క్లినిక్‌లు",
  filters: {
    all: "అన్నీ",
    check: "తనిఖీ చేయాలి",
    verified: "ధృవీకరించినవి",
    draft: "డ్రాఫ్ట్",
    blocked: "బ్లాక్ చేసినవి",
  },
  found: (count) => (count === 1 ? "1 క్లినిక్" : `${count} క్లినిక్‌లు`),
  foundWaitingFirst: (count) =>
    `${count === 1 ? "1 క్లినిక్" : `${count} క్లినిక్‌లు`}, వేచి ఉన్నవి ముందు`,
  noMatch: "ఏ క్లినిక్ దొరకలేదు. చిన్న పదంతో వెతకండి లేదా “అన్నీ” ఎంచుకోండి.",
  noClinics: "ఇంకా క్లినిక్‌లు లేవు",
  noClinicsDetail: "యజమాని పంపిన తర్వాత క్లినిక్ ఇక్కడ కనిపిస్తుంది.",

  columns: {
    clinic: "క్లినిక్",
    doctor: "డాక్టర్",
    status: "స్థితి",
    details: "వివరాలు",
    action: "చర్య",
  },
  statuses: {
    TO_CHECK: "తనిఖీ చేయాలి",
    VERIFIED: "ధృవీకరించారు",
    DRAFT: "డ్రాఫ్ట్",
    BLOCKED: "బ్లాక్ చేశారు",
  },
  andMore: (name, others) => `${name}, మరో ${others}`,
  sentToday: (time) => `ఈ రోజు పంపారు, ${time}`,
  sent: (date) => `${date}న పంపారు`,
  waiting: (days) => (days === 1 ? "1 రోజుగా వేచి ఉంది" : `${days} రోజులుగా వేచి ఉంది`),
  verifiedSince: (date) => `${date} నుంచి`,
  sentBack: "తిరిగి పంపాం",
  sentBackOn: (date) => `${date}న తిరిగి పంపాం`,
  blockedOn: (date) => `${date}న బ్లాక్ చేశాం`,
  // Short, so that the button fits in the table.
  review: "తనిఖీ",
  open: "తెరవండి",
}

export const adminClinicsText: Record<Language, AdminClinicsText> = { en, te }
