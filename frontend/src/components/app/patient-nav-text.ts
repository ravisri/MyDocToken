import type { Language } from "@/stores/language-store"

const en = {
  mainMenu: "Main menu",
  home: "Home",
  bookings: "Bookings",
  help: "Help",
  addClinic: "Run a clinic? Add your clinic",
  privacy: "Privacy and terms",
}

/** Words used by both PatientHeader and PatientFooter. */
export const patientNavText: Record<Language, typeof en> = {
  en,
  te: {
    mainMenu: "ప్రధాన మెనూ",
    home: "హోమ్",
    bookings: "బుకింగ్‌లు",
    help: "సహాయం",
    addClinic: "క్లినిక్ నడుపుతున్నారా? మీ క్లినిక్ చేర్చండి",
    privacy: "గోప్యత, నిబంధనలు",
  },
}
