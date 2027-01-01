import type { Language } from "@/stores/language-store"

const en = {
  title: "Find a doctor near you",
  subtitle: "Book a token. Wait at home, not at the clinic.",
  specializationsTitle: "What do you need help with?",
  areasTitle: "Areas with clinics",
  nearTitle: "Near you today",
  seeAll: "See all",
  loading: "Loading…",
  doctorsFound: (count: number) =>
    count === 1 ? "1 doctor shown" : `${count} doctors shown`,
  noClinics: (area: string) => `No clinics in ${area} yet`,
  noClinicsDetail: (area: string) => `Try another area. ${area} has doctors.`,
  seeDoctorsIn: (area: string) => `See doctors in ${area}`,
  noneToday: (area: string) => `No doctors today in ${area}`,
  noneTodayDetail: "You can book for another day.",
  noneNearby: "No doctors near you today",
  noneNearbyDetail: "Try one of these areas.",
  noClinicsAnywhere: "No clinics have joined yet",
  loadFailed: "Could not load doctors",
  loadFailedDetail: "Check your internet and try again.",
  tryAgain: "Try again",
  stepsTitle: "No more waiting for hours",
  stepBook: "Book a token",
  stepBookDetail: "Pick a doctor and a session",
  stepWait: "Stay home",
  stepWaitDetail: "Watch the live queue on your phone",
  stepCome: "Come in time",
  stepComeDetail: "We alert you when 3 people are ahead",
}

export type HomeText = typeof en

const te: HomeText = {
  title: "మీ దగ్గరలో డాక్టర్‌ను వెతకండి",
  subtitle: "టోకెన్ బుక్ చేయండి. క్లినిక్‌లో కాదు, ఇంట్లోనే వేచి ఉండండి.",
  specializationsTitle: "మీకు ఏ సమస్యకు సహాయం కావాలి?",
  areasTitle: "క్లినిక్‌లు ఉన్న ఏరియాలు",
  nearTitle: "ఈ రోజు మీ దగ్గరలో",
  seeAll: "అన్నీ చూడండి",
  loading: "లోడ్ అవుతోంది…",
  doctorsFound: (count) => `${count} డాక్టర్లు`,
  noClinics: (area) => `${area} లో ఇంకా క్లినిక్‌లు లేవు`,
  noClinicsDetail: (area) => `వేరే ఏరియా ప్రయత్నించండి. ${area} లో డాక్టర్లు ఉన్నారు.`,
  seeDoctorsIn: (area) => `${area} లో డాక్టర్లను చూడండి`,
  noneToday: (area) => `${area} లో ఈ రోజు డాక్టర్లు లేరు`,
  noneTodayDetail: "మీరు వేరే రోజుకు బుక్ చేయవచ్చు.",
  noneNearby: "ఈ రోజు మీ దగ్గరలో డాక్టర్లు లేరు",
  noneNearbyDetail: "ఈ ఏరియాలలో చూడండి.",
  noClinicsAnywhere: "ఇంకా ఏ క్లినిక్ చేరలేదు",
  loadFailed: "డాక్టర్ల వివరాలు లోడ్ కాలేదు",
  loadFailedDetail: "ఇంటర్నెట్ చూసుకుని మళ్లీ ప్రయత్నించండి.",
  tryAgain: "మళ్లీ ప్రయత్నించండి",
  stepsTitle: "ఇక గంటల తరబడి వేచి ఉండక్కర్లేదు",
  stepBook: "టోకెన్ బుక్ చేయండి",
  stepBookDetail: "డాక్టర్‌ను, సమయాన్ని ఎంచుకోండి",
  stepWait: "ఇంట్లోనే ఉండండి",
  stepWaitDetail: "మీ ఫోన్‌లో లైవ్ క్యూ చూడండి",
  stepCome: "సమయానికి రండి",
  stepComeDetail: "మీ ముందు 3 మంది ఉన్నప్పుడు అలర్ట్ పంపుతాము",
}

export const homeText: Record<Language, HomeText> = { en, te }
