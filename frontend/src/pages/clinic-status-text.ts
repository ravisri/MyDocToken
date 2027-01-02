import type { AdminClinicStatus } from "@shared/admin-clinics"
import type { PaymentMode } from "@shared/doctors"

import type { Language } from "@/stores/language-store"

const en = {
  backHome: "Back to home",
  loading: "Loading…",
  loadFailed: "Could not load your clinic",
  checkInternet: "Check your internet and try again.",
  tryAgain: "Try again",

  statuses: {
    TO_CHECK: "Under verification",
    VERIFIED: "Verified",
    DRAFT: "Draft",
  } as Record<AdminClinicStatus, string>,

  checking: "Checking your clinic",
  checkingDetail: "You can close this page. Come back here to see the result.",
  happening: "What is happening",
  youSent: "You sent the profile",
  weCheck: "We check the registration number",
  now: "Happening now",
  patientsBook: "Patients can book",
  afterCheck: "After we verify your clinic",

  sentBack: "One thing to correct",
  sentBackDetail: "Correct it and send it again.",
  message: "Message from MyDocToken",
  correct: "Correct the profile",

  yourClinic: "Your clinic",
  doctor: "Doctor",
  registration: "Registration",
  timings: "Timings",
  fee: "Fee",
  feeWithMode: (fee: string, mode: PaymentMode) =>
    mode === "CLINIC" ? `${fee}, at the clinic` : `${fee}, by UPI`,
  change: "Change the profile",
  changeRestarts: "A change starts the check again.",
}

export type ClinicStatusText = typeof en

const te: ClinicStatusText = {
  backHome: "హోమ్‌కు తిరిగి వెళ్లండి",
  loading: "లోడ్ అవుతోంది…",
  loadFailed: "మీ క్లినిక్ వివరాలు లోడ్ కాలేదు",
  checkInternet: "ఇంటర్నెట్ చూసుకుని మళ్లీ ప్రయత్నించండి.",
  tryAgain: "మళ్లీ ప్రయత్నించండి",

  statuses: {
    TO_CHECK: "పరిశీలనలో ఉంది",
    VERIFIED: "ధృవీకరించారు",
    DRAFT: "డ్రాఫ్ట్",
  },

  checking: "మీ క్లినిక్‌ను పరిశీలిస్తున్నాము",
  checkingDetail: "ఈ పేజీని మూసేయవచ్చు. ఫలితం కోసం మళ్లీ ఇక్కడికి రండి.",
  happening: "ఇప్పుడు ఏం జరుగుతోంది",
  youSent: "మీరు ప్రొఫైల్ పంపారు",
  weCheck: "రిజిస్ట్రేషన్ నంబర్ చూస్తున్నాము",
  now: "ఇప్పుడు జరుగుతోంది",
  patientsBook: "పేషెంట్లు బుక్ చేసుకోవచ్చు",
  afterCheck: "మీ క్లినిక్ పరిశీలన పూర్తయ్యాక",

  sentBack: "ఒకటి సరిచేయాలి",
  sentBackDetail: "సరిచేసి మళ్లీ పంపండి.",
  message: "MyDocToken నుంచి సందేశం",
  correct: "ప్రొఫైల్ సరిచేయండి",

  yourClinic: "మీ క్లినిక్",
  doctor: "డాక్టర్",
  registration: "రిజిస్ట్రేషన్",
  timings: "సమయాలు",
  fee: "ఫీజు",
  feeWithMode: (fee, mode) =>
    mode === "CLINIC" ? `${fee}, క్లినిక్‌లో` : `${fee}, UPI ద్వారా`,
  change: "ప్రొఫైల్ మార్చండి",
  changeRestarts: "ఏదైనా మార్చితే పరిశీలన మళ్లీ మొదలవుతుంది.",
}

export const clinicStatusText: Record<Language, ClinicStatusText> = { en, te }
