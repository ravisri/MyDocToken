import { ApiError } from "@/lib/api-client"
import type { Language } from "@/stores/language-store"

const en = {
  title: "Sign in to book",
  subtitle: "One tap, then choose your date.",
  benefitQueue: "See your token and the live queue",
  benefitAlert: "Get an alert when 3 people are ahead",
  benefitFamily: "Book for your whole family",
  continueWithGoogle: "Continue with Google",
  signingIn: "Signing in…",
  privacyNote: "We use only your name and email, never your password. See",
  privacyLink: "privacy and terms",
  staffNote: "Doctors and clinic staff sign in here too.",
  errors: {
    notSetUp: "Google sign-in is not set up yet.",
    scriptFailed:
      "Could not load Google sign-in. Check your internet and refresh the page.",
    popupFailed: "Google did not sign you in. Please try again.",
    popupBlocked:
      "Your browser blocked the Google window. Allow pop-ups and try again.",
    rejected:
      "Google sign-in did not finish. Try again, and check that your Google email is verified.",
    network: "Could not reach the server. Check your internet and try again.",
    unavailable: "Sign-in is not available right now. Please try again later.",
  },
}

export type SignInText = typeof en
export type SignInErrorKey = keyof SignInText["errors"]

const te: SignInText = {
  title: "బుక్ చేయడానికి సైన్ ఇన్ చేయండి",
  subtitle: "ఒక్కసారి నొక్కండి, తర్వాత తేదీ ఎంచుకోండి.",
  benefitQueue: "మీ టోకెన్, లైవ్ క్యూ చూడండి",
  benefitAlert: "మీ ముందు 3 మంది ఉన్నప్పుడు అలర్ట్ వస్తుంది",
  benefitFamily: "మీ కుటుంబం అందరికీ బుక్ చేయండి",
  continueWithGoogle: "Google తో కొనసాగండి",
  signingIn: "సైన్ ఇన్ అవుతోంది…",
  privacyNote: "మేము మీ పేరు, ఈమెయిల్ మాత్రమే వాడతాము. మీ పాస్‌వర్డ్ ఎప్పుడూ తీసుకోము. చూడండి:",
  privacyLink: "గోప్యత, నిబంధనలు",
  staffNote: "డాక్టర్లు, క్లినిక్ సిబ్బంది కూడా ఇక్కడే సైన్ ఇన్ చేయాలి.",
  errors: {
    notSetUp: "Google సైన్ ఇన్ ఇంకా సిద్ధంగా లేదు.",
    scriptFailed: "Google సైన్ ఇన్ లోడ్ కాలేదు. ఇంటర్నెట్ చూసుకుని పేజీని రిఫ్రెష్ చేయండి.",
    popupFailed: "Google సైన్ ఇన్ కాలేదు. మళ్లీ ప్రయత్నించండి.",
    popupBlocked: "మీ బ్రౌజర్ Google విండోను ఆపింది. పాప్-అప్‌లను అనుమతించి మళ్లీ ప్రయత్నించండి.",
    rejected:
      "Google సైన్ ఇన్ పూర్తి కాలేదు. మళ్లీ ప్రయత్నించండి. మీ Google ఈమెయిల్ వెరిఫై అయిందో చూడండి.",
    network: "సర్వర్‌ను చేరుకోలేకపోయాము. ఇంటర్నెట్ చూసుకుని మళ్లీ ప్రయత్నించండి.",
    unavailable: "సైన్ ఇన్ ప్రస్తుతం అందుబాటులో లేదు. కొంతసేపటి తర్వాత ప్రయత్నించండి.",
  },
}

export const signInText: Record<Language, SignInText> = { en, te }

/** Picks our own message from the error code, because the server answers only in English. */
export function getSignInErrorKey(error: Error): SignInErrorKey {
  const code = error instanceof ApiError ? error.code : undefined
  if (code === "NETWORK") return "network"
  if (code === "UNAUTHENTICATED") return "rejected"
  return "unavailable"
}
