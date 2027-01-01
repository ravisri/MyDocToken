import type { Language } from "@/stores/language-store"

const en = {
  directions: "Get directions",
  newTab: "opens in a new tab",
}

type DirectionsLinkText = typeof en

const te: DirectionsLinkText = {
  directions: "దారి చూపించండి",
  newTab: "కొత్త ట్యాబ్‌లో తెరుచుకుంటుంది",
}

export const directionsLinkText: Record<Language, DirectionsLinkText> = {
  en,
  te,
}
