import type { ClinicRole } from "@shared/auth"

import type { ReceptionPage } from "@/components/app/reception-nav"
import type { Language } from "@/stores/language-store"

const en = {
  menu: "Reception menu",
  pages: {
    queue: "Today’s queue",
    payments: "Payment checks",
    walkIn: "Add walk-in",
    refunds: "Refunds to send",
    unavailable: "Doctor unavailable",
  } as Record<ReceptionPage, string>,
  /** Short names for the bottom menu on phones. */
  shortPages: {
    queue: "Queue",
    payments: "Payments",
    walkIn: "Walk-in",
    refunds: "More",
    unavailable: "More",
  } as Record<ReceptionPage, string>,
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
    pages: {
      queue: "ఈ రోజు క్యూ",
      payments: "చెల్లింపుల తనిఖీ",
      walkIn: "నేరుగా వచ్చినవారు",
      refunds: "పంపాల్సిన రీఫండ్‌లు",
      unavailable: "డాక్టర్ అందుబాటులో లేరు",
    },
    shortPages: {
      queue: "క్యూ",
      payments: "చెల్లింపులు",
      walkIn: "వాక్-ఇన్",
      refunds: "మరిన్ని",
      unavailable: "మరిన్ని",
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
