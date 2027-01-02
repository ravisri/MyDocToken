import { Hospital, House, MessageSquareWarning, Smartphone } from "lucide-react"

import type { NavItem } from "@/components/app/reception-nav"
import { ADMIN_CLINICS_PATH } from "@/lib/admin"

export type AdminPage =
  "adminHome" | "adminClinics" | "upiChanges" | "complaints"

/** The same on phones and desktop. Pages that are not built yet: see reception-nav. */
export const adminNav: NavItem<AdminPage>[] = [
  { page: "adminHome", to: "/admin", icon: House },
  { page: "adminClinics", to: ADMIN_CLINICS_PATH, icon: Hospital },
  { page: "upiChanges", to: "/admin/upi-changes", icon: Smartphone },
  { page: "complaints", to: "/admin/complaints", icon: MessageSquareWarning },
]
