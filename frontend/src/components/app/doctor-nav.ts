import { ClipboardList, ListOrdered, MessageSquare } from "lucide-react"

import { adminNav, type AdminPage } from "@/components/app/admin-nav"
import {
  receptionNav,
  receptionPhoneNav,
  type NavItem,
  type ReceptionPage,
} from "@/components/app/reception-nav"
import { DOCTOR_QUEUE_PATH } from "@/lib/staff-clinic"

type DoctorPage = "doctorQueue" | "visits" | "feedback"

export type StaffPage = ReceptionPage | DoctorPage | AdminPage

/** The same on phones and desktop. Pages that are not built yet: see reception-nav. */
const doctorNav: NavItem<DoctorPage>[] = [
  { page: "doctorQueue", to: DOCTOR_QUEUE_PATH, icon: ListOrdered },
  { page: "visits", to: "/doctor/visits", icon: ClipboardList },
  { page: "feedback", to: "/doctor/feedback", icon: MessageSquare },
]

type StaffNav = {
  /** Its name in staff-nav-text. */
  label: "menu" | "doctorMenu" | "adminMenu"
  side: NavItem<StaffPage>[]
  phone: NavItem<StaffPage>[]
}

/** The menu that a staff page belongs to. */
export function getStaffNav(page: StaffPage): StaffNav {
  if (adminNav.some((item) => item.page === page)) {
    return { label: "adminMenu", side: adminNav, phone: adminNav }
  }
  return doctorNav.some((item) => item.page === page)
    ? { label: "doctorMenu", side: doctorNav, phone: doctorNav }
    : { label: "menu", side: receptionNav, phone: receptionPhoneNav }
}
