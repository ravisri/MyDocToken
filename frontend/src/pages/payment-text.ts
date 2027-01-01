import type { Language } from "@/stores/language-store"

const en = {
  title: "Pay by UPI",
  back: "Patient details",
  backTo: "Back to patient details",

  payment: "Payment",
  amount: "Amount to pay",
  open: "Open UPI app",
  openAgain: "Open UPI app again",
  ifNotOpen: "If it does not open, copy the UPI ID.",
  scanOrCopy: "Scan the code with your phone, or copy the UPI ID.",
  upiId: "UPI ID",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Could not copy. Select the UPI ID and copy it yourself.",
  /** Around the clinic's name. */
  checkName: [
    "Before you pay, check that the name is ",
    ". The money goes straight to the clinic.",
  ],
  otherPhone: "Pay from another phone",
  scan: "Scan with any UPI app",
  qrLabel: (clinic: string, fee: number) =>
    `UPI QR code for ${clinic}, ${fee} rupees`,

  howTitle: "How it works",
  pay: (fee: string) => `Pay ${fee}`,
  payDetail: "Pay the exact amount.",
  findUtr: "Find the UTR number",
  findUtrDetail: "12 digits, in the payment details of your UPI app.",
  comeBack: "Come back and tap “I have paid”",
  comeBackDetail: "You send the UTR number on the next step.",

  keptForYou: "Kept for you",
  paidLate:
    "Paid after the time ends? You get a token if a seat is free, or your money back.",
  paid: "I have paid",

  /** P7 replaces these. */
  proofTitle: "Send payment proof",
  proofBack: "Payment",
  proofBackTo: "Back to payment",
  proofSoon: "This step is not ready yet",
  proofSoonDetail: "You cannot send your payment proof here yet.",
}

export type PaymentText = typeof en

const te: PaymentText = {
  title: "UPI తో చెల్లించండి",
  back: "పేషెంట్ వివరాలు",
  backTo: "పేషెంట్ వివరాలకు వెళ్లండి",

  payment: "చెల్లింపు",
  amount: "చెల్లించాల్సిన మొత్తం",
  open: "UPI యాప్ తెరవండి",
  openAgain: "UPI యాప్ మళ్లీ తెరవండి",
  ifNotOpen: "యాప్ తెరుచుకోకపోతే, UPI ID కాపీ చేయండి.",
  scanOrCopy: "మీ ఫోన్‌తో కోడ్ స్కాన్ చేయండి, లేదా UPI ID కాపీ చేయండి.",
  upiId: "UPI ID",
  copy: "కాపీ",
  copied: "కాపీ అయింది",
  copyFailed: "కాపీ కాలేదు. UPI ID ని ఎంచుకుని మీరే కాపీ చేయండి.",
  checkName: [
    "చెల్లించే ముందు, పేరు ",
    " అని ఉందో లేదో చూడండి. డబ్బు నేరుగా క్లినిక్‌కు వెళ్తుంది.",
  ],
  otherPhone: "వేరే ఫోన్ నుండి చెల్లించండి",
  scan: "ఏ UPI యాప్‌తోనైనా స్కాన్ చేయండి",
  qrLabel: (clinic, fee) => `${clinic} UPI QR కోడ్, ${fee} రూపాయలు`,

  howTitle: "ఇలా చేయండి",
  pay: (fee) => `${fee} చెల్లించండి`,
  payDetail: "సరిగ్గా ఇదే మొత్తం చెల్లించండి.",
  findUtr: "UTR నంబర్ చూడండి",
  findUtrDetail: "మీ UPI యాప్‌లో, చెల్లింపు వివరాల్లో 12 అంకెలు ఉంటాయి.",
  comeBack: "తిరిగి వచ్చి “చెల్లించాను” నొక్కండి",
  comeBackDetail: "తర్వాతి దశలో UTR నంబర్ పంపుతారు.",

  keptForYou: "మీ కోసం ఉంచాం",
  paidLate: "సమయం ముగిశాక చెల్లించారా? సీటు ఖాళీ ఉంటే టోకెన్ వస్తుంది, లేదంటే మీ డబ్బు తిరిగి వస్తుంది.",
  paid: "చెల్లించాను",

  proofTitle: "చెల్లింపు రుజువు పంపండి",
  proofBack: "చెల్లింపు",
  proofBackTo: "చెల్లింపుకు వెళ్లండి",
  proofSoon: "ఈ దశ ఇంకా సిద్ధం కాలేదు",
  proofSoonDetail: "చెల్లింపు రుజువును ఇక్కడ ఇంకా పంపలేరు.",
}

export const paymentText: Record<Language, PaymentText> = { en, te }
