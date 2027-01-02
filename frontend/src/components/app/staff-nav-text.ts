import type { ClinicRole } from "@shared/auth"

import type { StaffPage } from "@/components/app/doctor-nav"
import type { Language } from "@/stores/language-store"

const en = {
  menu: "Reception menu",
  doctorMenu: "Doctor menu",
  pages: {
    queue: "Today’s queue",
    payments: "Payment checks",
    walkIn: "Add walk-in",
    refunds: "Refunds to send",
    unavailable: "Doctor unavailable",
    doctorQueue: "Queue",
    visits: "Visit records",
    feedback: "Feedback",
  } as Record<StaffPage, string>,
  /** Short names for the bottom menu on phones. */
  shortPages: {
    queue: "Queue",
    payments: "Payments",
    walkIn: "Walk-in",
    refunds: "More",
    unavailable: "More",
    doctorQueue: "Queue",
    visits: "Visit records",
    feedback: "Feedback",
  } as Record<StaffPage, string>,
  account: "Your account",
  patientPages: "Patient pages",
  roles: {
    RECEPTIONIST: "Reception",
    DOCTOR: "Doctor",
    OWNER: "Owner",
  } as Record<ClinicRole, string>,
}

/** Words used by the menus in StaffLayout. */
export const staffNavText: Record<Language, typeof en> = {
  en,
  te: {
    menu: "రిసెప్షన్ మెనూ",
    doctorMenu: "డాక్టర్ మెనూ",
    pages: {
      queue: "ఈ రోజు క్యూ",
      payments: "చెల్లింపుల తనిఖీ",
      walkIn: "నేరుగా వచ్చినవారు",
      refunds: "పంపాల్సిన రీఫండ్‌లు",
      unavailable: "డాక్టర్ అందుబాటులో లేరు",
      doctorQueue: "క్యూ",
      visits: "విజిట్ రికార్డులు",
      feedback: "అభిప్రాయాలు",
    },
    shortPages: {
      queue: "క్యూ",
      payments: "చెల్లింపులు",
      walkIn: "వాక్-ఇన్",
      refunds: "మరిన్ని",
      unavailable: "మరిన్ని",
      doctorQueue: "క్యూ",
      visits: "రికార్డులు",
      feedback: "అభిప్రాయాలు",
    },
    account: "మీ ఖాతా",
    patientPages: "పేషెంట్ పేజీలు",
    roles: {
      RECEPTIONIST: "రిసెప్షన్",
      DOCTOR: "డాక్టర్",
      OWNER: "యజమాని",
    },
  },
}
