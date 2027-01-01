import type { Problem } from "@shared/bookings"
import type { Relation } from "@shared/family"

import type { Language } from "@/stores/language-store"

const en = {
  title: "Patient details",
  back: "Date and session",
  backTo: "Back to date and session",

  who: "Who is coming?",
  relation: {
    SELF: "Me",
    MOTHER: "Mother",
    FATHER: "Father",
    WIFE: "Wife",
    HUSBAND: "Husband",
    SON: "Son",
    DAUGHTER: "Daughter",
    OTHER: "Other",
  } as Record<Relation, string>,
  add: "Add",
  newPerson: "New person",

  details: "Check the details",
  name: "Full name",
  age: "Age",
  phone: "Phone number",
  relationLabel: "Relation to you (optional)",
  chooseRelation: "Choose",
  nameError: "Enter the patient's name",
  ageError: "Enter 0 to 120",
  phoneError: "Enter a 10-digit mobile number",

  problemTitle: "What is the problem?",
  optional: "(optional)",
  onlyClinic: "Only the clinic can see this.",
  problem: {
    FEVER: "Fever",
    COUGH_COLD: "Cough or cold",
    PAIN: "Pain",
    FOLLOW_UP: "Follow-up visit",
  } as Record<Problem, string>,
  note: "Anything else?",

  saving: "Saving…",
  /** What happens after this page depends on how the clinic takes the fee. */
  next: {
    CLINIC: {
      pay: (fee: string) => `Pay ${fee} at the clinic`,
      submit: "Get my token",
      saveFailed:
        "Could not confirm your token. Check your internet and try again.",
    },
    UPI: {
      pay: (fee: string) => `Next, pay ${fee} by UPI`,
      submit: "Continue to payment",
      saveFailed:
        "Could not save the details. Check your internet and try again.",
    },
  },
}

export type PatientDetailsText = typeof en

const te: PatientDetailsText = {
  title: "పేషెంట్ వివరాలు",
  back: "తేదీ, సమయం",
  backTo: "తేదీ, సమయానికి వెళ్లండి",

  who: "ఎవరు వస్తున్నారు?",
  relation: {
    SELF: "నేను",
    MOTHER: "అమ్మ",
    FATHER: "నాన్న",
    WIFE: "భార్య",
    HUSBAND: "భర్త",
    SON: "కొడుకు",
    DAUGHTER: "కూతురు",
    OTHER: "ఇతరులు",
  },
  add: "చేర్చండి",
  newPerson: "కొత్త వ్యక్తి",

  details: "వివరాలు సరిచూసుకోండి",
  name: "పూర్తి పేరు",
  age: "వయసు",
  phone: "ఫోన్ నంబర్",
  relationLabel: "మీకు ఏమవుతారు? (ఇష్టమైతే)",
  chooseRelation: "ఎంచుకోండి",
  nameError: "పేషెంట్ పేరు రాయండి",
  ageError: "0 నుండి 120 వరకు రాయండి",
  phoneError: "10 అంకెల మొబైల్ నంబర్ రాయండి",

  problemTitle: "సమస్య ఏమిటి?",
  optional: "(ఇష్టమైతే)",
  onlyClinic: "ఇది క్లినిక్‌కు మాత్రమే కనిపిస్తుంది.",
  problem: {
    FEVER: "జ్వరం",
    COUGH_COLD: "దగ్గు లేదా జలుబు",
    PAIN: "నొప్పి",
    FOLLOW_UP: "మళ్లీ చూపించుకోవడం",
  },
  note: "ఇంకా ఏమైనా చెప్పాలా?",

  saving: "సేవ్ చేస్తున్నాం…",
  next: {
    CLINIC: {
      pay: (fee) => `క్లినిక్‌లో ${fee} చెల్లించండి`,
      submit: "నా టోకెన్ తీసుకోండి",
      saveFailed: "మీ టోకెన్ ఖరారు కాలేదు. ఇంటర్నెట్ చూసుకుని మళ్లీ ప్రయత్నించండి.",
    },
    UPI: {
      pay: (fee) => `తర్వాత, UPI తో ${fee} చెల్లించండి`,
      submit: "చెల్లింపుకు వెళ్లండి",
      saveFailed: "వివరాలు సేవ్ కాలేదు. ఇంటర్నెట్ చూసుకుని మళ్లీ ప్రయత్నించండి.",
    },
  },
}

export const patientDetailsText: Record<Language, PatientDetailsText> = {
  en,
  te,
}
