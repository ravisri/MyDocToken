import type { ClinicRole } from "@shared/auth"

import type { StaffPage } from "@/components/app/doctor-nav"
import type { Language } from "@/stores/language-store"

/** What someone is in the menus: their role at the clinic, or our super admin. */
export type StaffRole = ClinicRole | "ADMIN"

const en = {
  menu: "Reception menu",
  doctorMenu: "Doctor menu",
  adminMenu: "Admin menu",
  pages: {
    queue: "Today’s queue",
    payments: "Payment checks",
    walkIn: "Add walk-in",
    refunds: "Refunds to send",
    unavailable: "Doctor unavailable",
    doctorQueue: "Queue",
    visits: "Visit records",
    feedback: "Feedback",
    adminHome: "Admin home",
    adminClinics: "Clinics",
    upiChanges: "UPI ID changes",
    complaints: "Complaints",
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
    adminHome: "Home",
    adminClinics: "Clinics",
    upiChanges: "UPI IDs",
    complaints: "Complaints",
  } as Record<StaffPage, string>,
  /** Before the number of things to do, for screen readers. */
  waiting: "Waiting:",
  account: "Your account",
  patientPages: "Patient pages",
  /** The doctor's queue, for an owner who is also the doctor. */
  myQueue: "My queue",
  roles: {
    RECEPTIONIST: "Reception",
    DOCTOR: "Doctor",
    OWNER: "Owner",
    ADMIN: "Super Admin",
  } as Record<StaffRole, string>,
}

/** Words used by the menus in StaffLayout. */
export const staffNavText: Record<Language, typeof en> = {
  en,
  te: {
    menu: "రిసెప్షన్ మెనూ",
    doctorMenu: "డాక్టర్ మెనూ",
    adminMenu: "అడ్మిన్ మెనూ",
    pages: {
      queue: "ఈ రోజు క్యూ",
      payments: "చెల్లింపుల తనిఖీ",
      walkIn: "నేరుగా వచ్చినవారు",
      refunds: "పంపాల్సిన రీఫండ్‌లు",
      unavailable: "డాక్టర్ అందుబాటులో లేరు",
      doctorQueue: "క్యూ",
      visits: "విజిట్ రికార్డులు",
      feedback: "అభిప్రాయాలు",
      adminHome: "అడ్మిన్ హోమ్",
      adminClinics: "క్లినిక్‌లు",
      upiChanges: "UPI ID మార్పులు",
      complaints: "ఫిర్యాదులు",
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
      adminHome: "హోమ్",
      adminClinics: "క్లినిక్‌లు",
      upiChanges: "UPI IDలు",
      complaints: "ఫిర్యాదులు",
    },
    waiting: "వేచి ఉన్నవి:",
    account: "మీ ఖాతా",
    patientPages: "పేషెంట్ పేజీలు",
    myQueue: "నా క్యూ",
    roles: {
      RECEPTIONIST: "రిసెప్షన్",
      DOCTOR: "డాక్టర్",
      OWNER: "యజమాని",
      ADMIN: "సూపర్ అడ్మిన్",
    },
  },
}
