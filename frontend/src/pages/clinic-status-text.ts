import type { AdminClinicStatus } from "@shared/admin-clinics"
import type { BlockReason, SentBackReason } from "@shared/clinic-review"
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
    BLOCKED: "Blocked",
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
  sentBackReasons: {
    CERTIFICATE_UNCLEAR:
      "The certificate photo is not clear. Please add a new photo.",
    REGISTRATION_WRONG:
      "The registration number is wrong. Please check it with your certificate.",
    UPI_NAME_DIFFERENT:
      "The name on the UPI ID does not match the clinic or the doctor. Please add another UPI ID.",
    ADDRESS_INCOMPLETE:
      "The address is not complete. Please add the building and the street.",
  } satisfies Record<SentBackReason, string>,
  correct: "Correct the profile",

  live: "Your clinic is live",
  liveDetail: "Patients can find you and book tokens.",
  tellPatients: "Tell your patients",
  shareLink: "Share this link. Patients can book a token from it.",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Could not copy. Press and hold the link to copy it.",
  startDay: "Start your clinic day",
  openQueue: "Open today’s queue",
  openQueueDetail: "Check in patients and add walk-ins.",

  blocked: "Your clinic is blocked",
  blockedDetail: "Patients cannot find it or book tokens.",
  whyBlocked: "Why it is blocked",
  blockReasons: {
    CERTIFICATE_FAKE: "The registration certificate is not real.",
    CLINIC_NOT_FOUND: "We could not find a clinic at this address.",
    NOT_A_DOCTOR: "We could not confirm that this person is a doctor.",
  } satisfies Record<BlockReason, string>,
  canOpenAgain: "If this is a mistake, talk to us. We can check it again.",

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
    BLOCKED: "బ్లాక్ చేశారు",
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
  sentBackReasons: {
    CERTIFICATE_UNCLEAR: "సర్టిఫికెట్ ఫోటో స్పష్టంగా లేదు. దయచేసి కొత్త ఫోటో జోడించండి.",
    REGISTRATION_WRONG: "రిజిస్ట్రేషన్ నంబర్ తప్పుగా ఉంది. దయచేసి సర్టిఫికెట్‌తో సరిచూడండి.",
    UPI_NAME_DIFFERENT:
      "UPI IDలోని పేరు క్లినిక్ లేదా డాక్టర్ పేరుతో సరిపోలేదు. దయచేసి వేరే UPI ID ఇవ్వండి.",
    ADDRESS_INCOMPLETE: "చిరునామా పూర్తిగా లేదు. దయచేసి భవనం, వీధి పేరు జోడించండి.",
  },
  correct: "ప్రొఫైల్ సరిచేయండి",

  live: "మీ క్లినిక్ అందుబాటులో ఉంది",
  liveDetail: "పేషెంట్లు మిమ్మల్ని కనుగొని టోకెన్లు బుక్ చేసుకోవచ్చు.",
  tellPatients: "మీ పేషెంట్లకు చెప్పండి",
  shareLink: "ఈ లింక్ పంపండి. పేషెంట్లు దాని నుంచి టోకెన్ బుక్ చేసుకోవచ్చు.",
  copy: "కాపీ",
  copied: "కాపీ అయింది",
  copyFailed: "కాపీ కాలేదు. లింక్‌ను నొక్కి పట్టుకుని కాపీ చేయండి.",
  startDay: "మీ క్లినిక్ రోజు ప్రారంభించండి",
  openQueue: "ఈ రోజు క్యూ తెరవండి",
  openQueueDetail: "పేషెంట్లను చెక్-ఇన్ చేయండి, నేరుగా వచ్చినవారిని జోడించండి.",

  blocked: "మీ క్లినిక్‌ను బ్లాక్ చేశారు",
  blockedDetail: "పేషెంట్లకు ఇది కనిపించదు, టోకెన్లు బుక్ చేసుకోలేరు.",
  whyBlocked: "ఎందుకు బ్లాక్ చేశారు",
  blockReasons: {
    CERTIFICATE_FAKE: "రిజిస్ట్రేషన్ సర్టిఫికెట్ నిజమైనది కాదు.",
    CLINIC_NOT_FOUND: "ఈ చిరునామాలో క్లినిక్ దొరకలేదు.",
    NOT_A_DOCTOR: "ఈ వ్యక్తి డాక్టర్ అని నిర్ధారించలేకపోయాము.",
  },
  canOpenAgain: "ఇది పొరపాటు అయితే మాతో మాట్లాడండి. మళ్లీ పరిశీలించగలము.",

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
