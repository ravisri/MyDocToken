import type { Language } from "@/stores/language-store"

const en = {
  title: "Send payment proof",
  subtitle: (fee: string, clinic: string) => `${fee} to ${clinic}`,
  back: "Pay by UPI",
  backTo: "Back to payment",
  backStatus: "Payment status",
  backToStatus: "Back to payment status",
  proof: "Payment proof",

  utrTitle: "Type the UTR number",
  utr: "UTR number",
  digits: (count: number, total: number) => `${count} of ${total} digits`,
  utrError: "The UTR number has 12 digits. Check it once more.",
  exampleLabel:
    "Example of a UPI payment receipt. The UTR number is the 12-digit number under the amount. Some apps call it UPI Ref. No.",
  examplePaid: "Paid",
  exampleNote:
    "Look for this in your UPI app. Some apps call it “UPI Ref. No.”",

  screenshotTitle: "Add the payment screenshot",
  screenshot: "Payment screenshot",
  choose: "Choose a screenshot",
  fromPhotos: "From your photos",
  change: "Tap to change",
  noScreenshot: "Add the screenshot so the clinic can check it.",
  notPicture: "We cannot read this file. Choose a screenshot or a photo.",
  tooLarge: (megabytes: number) =>
    `This picture is larger than ${megabytes} MB. Choose a smaller one.`,

  safeTitle: "Your seat stays safe",
  safeDetail:
    "After you send this, the timer stops. The clinic checks its bank app and confirms your token.",

  lateTitle: "The 10 minutes are over",
  lateDetail:
    "You can still send the proof. You get a token if a seat is free, or your money back.",

  send: "Send to clinic",
  sending: "Sending…",
  sendFailed: "Could not send. Check your internet and try again.",
}

export type PaymentProofText = typeof en

const te: PaymentProofText = {
  title: "చెల్లింపు రుజువు పంపండి",
  subtitle: (fee, clinic) => `${clinic}‌కు ${fee}`,
  back: "UPI తో చెల్లింపు",
  backTo: "చెల్లింపుకు వెళ్లండి",
  backStatus: "చెల్లింపు స్థితి",
  backToStatus: "చెల్లింపు స్థితికి వెళ్లండి",
  proof: "చెల్లింపు రుజువు",

  utrTitle: "UTR నంబర్ టైప్ చేయండి",
  utr: "UTR నంబర్",
  digits: (count, total) => `${total} లో ${count} అంకెలు`,
  utrError: "UTR నంబర్‌లో 12 అంకెలు ఉంటాయి. మరోసారి చూడండి.",
  exampleLabel:
    "UPI చెల్లింపు రసీదు ఉదాహరణ. మొత్తం కింద ఉన్న 12 అంకెల నంబరే UTR నంబర్. కొన్ని యాప్‌లలో దీన్ని UPI Ref. No. అంటారు.",
  examplePaid: "చెల్లించారు",
  exampleNote: "మీ UPI యాప్‌లో ఇది చూడండి. కొన్ని యాప్‌లలో దీన్ని “UPI Ref. No.” అంటారు.",

  screenshotTitle: "చెల్లింపు స్క్రీన్‌షాట్ జోడించండి",
  screenshot: "చెల్లింపు స్క్రీన్‌షాట్",
  choose: "స్క్రీన్‌షాట్ ఎంచుకోండి",
  fromPhotos: "మీ ఫోటోల నుండి",
  change: "మార్చడానికి నొక్కండి",
  noScreenshot: "క్లినిక్ చూసేందుకు స్క్రీన్‌షాట్ జోడించండి.",
  notPicture: "ఈ ఫైల్ తెరవలేకపోయాం. స్క్రీన్‌షాట్ లేదా ఫోటో ఎంచుకోండి.",
  tooLarge: (megabytes) => `ఈ ఫోటో ${megabytes} MB కంటే పెద్దది. చిన్నది ఎంచుకోండి.`,

  safeTitle: "మీ సీటు భద్రంగా ఉంటుంది",
  safeDetail: "ఇది పంపాక టైమర్ ఆగుతుంది. క్లినిక్ తన బ్యాంక్ యాప్‌లో చూసి మీ టోకెన్ ఖాయం చేస్తుంది.",

  lateTitle: "10 నిమిషాలు అయిపోయాయి",
  lateDetail:
    "మీరు ఇప్పటికీ రుజువు పంపవచ్చు. సీటు ఖాళీ ఉంటే టోకెన్ వస్తుంది, లేదంటే మీ డబ్బు తిరిగి వస్తుంది.",

  send: "క్లినిక్‌కు పంపండి",
  sending: "పంపుతున్నాం…",
  sendFailed: "పంపలేకపోయాం. ఇంటర్నెట్ చూసుకుని మళ్లీ ప్రయత్నించండి.",
}

export const paymentProofText: Record<Language, PaymentProofText> = { en, te }
