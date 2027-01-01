import type { Language } from "@/stores/language-store"

const en = {
  areaLabel: "Your area",
  areaPlaceholder: "e.g. Hanamkonda",
  areaMissing: "Type your area",
  useLocation: "Use my location",
  locating: "Finding you…",
  usingLocation: "Using your location",
  seeDoctors: "See doctors",
  positionProblems: {
    refused: "Location is off. Type your area below.",
    notFound: "Could not find your location. Type your area below.",
  },
}

export const areaSearchText: Record<Language, typeof en> = {
  en,
  te: {
    areaLabel: "మీ ఏరియా",
    areaPlaceholder: "ఉదా. Hanamkonda",
    areaMissing: "మీ ఏరియా టైప్ చేయండి",
    useLocation: "నా లొకేషన్ వాడండి",
    locating: "వెతుకుతోంది…",
    usingLocation: "మీ లొకేషన్ వాడుతున్నాము",
    seeDoctors: "డాక్టర్లను చూడండి",
    positionProblems: {
      refused: "లొకేషన్ ఆఫ్‌లో ఉంది. కింద మీ ఏరియా టైప్ చేయండి.",
      notFound: "మీ లొకేషన్ దొరకలేదు. కింద మీ ఏరియా టైప్ చేయండి.",
    },
  },
}
