import type { Language } from "@/stores/language-store"

const en = {
  heldFor: "Seat held for",
  moreTime: "I need more time",
  addingTime: "Adding time…",
  /** Read out by screen readers only. */
  twoMinutesLeft: "Your seat is held for 2 more minutes.",
  timeAdded: "You have 10 more minutes.",
  moreTimeFailed: "Could not add time. Please try again.",
}

export type HoldText = typeof en

const te: HoldText = {
  heldFor: "సీటు ఉంచే సమయం",
  moreTime: "ఇంకా సమయం కావాలి",
  addingTime: "సమయం పెంచుతున్నాం…",
  twoMinutesLeft: "మీ సీటు ఇంకా 2 నిమిషాలు మాత్రమే ఉంచుతాం.",
  timeAdded: "మీకు ఇంకా 10 నిమిషాలు ఉన్నాయి.",
  moreTimeFailed: "సమయం పెంచలేకపోయాం. మళ్లీ ప్రయత్నించండి.",
}

export const holdText: Record<Language, HoldText> = { en, te }
