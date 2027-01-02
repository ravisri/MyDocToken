import type { Language } from "@/stores/language-store"

const en = {
  mainMenu: "Main menu",
  home: "Home",
  bookings: "Bookings",
  help: "Help",
  profile: "Profile",
  addClinic: "Run a clinic? Add your clinic",
  privacy: "Privacy and terms",
  changeTheme: "Change light or dark theme",
  logout: "Log out",
  loggingOut: "Logging out…",
  logoutFailed: "Could not log out. Check your internet and try again.",
}

/** Words used by the patient menus: PatientHeader, PatientFooter and PatientBottomNav. */
export const patientNavText: Record<Language, typeof en> = {
  en,
  te: {
    mainMenu: "ప్రధాన మెనూ",
    home: "హోమ్",
    bookings: "బుకింగ్‌లు",
    help: "సహాయం",
    profile: "ప్రొఫైల్",
    addClinic: "క్లినిక్ నడుపుతున్నారా? మీ క్లినిక్ చేర్చండి",
    privacy: "గోప్యత, నిబంధనలు",
    changeTheme: "లైట్ లేదా డార్క్ థీమ్ మార్చండి",
    logout: "లాగ్ అవుట్",
    loggingOut: "లాగ్ అవుట్ అవుతోంది…",
    logoutFailed: "లాగ్ అవుట్ కాలేదు. మీ ఇంటర్నెట్ చూసుకుని మళ్లీ ప్రయత్నించండి.",
  },
}
