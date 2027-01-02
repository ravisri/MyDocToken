import {
  CalendarX,
  Ellipsis,
  IndianRupee,
  ListOrdered,
  Undo2,
  UserPlus,
  type LucideIcon,
} from "lucide-react"

import { RECEPTION_PATH } from "@/lib/staff-clinic"

export type ReceptionPage =
  "queue" | "payments" | "walkIn" | "refunds" | "unavailable"

type NavItem = { page: ReceptionPage; to: string; icon: LucideIcon }

/**
 * Side menu on desktop. Words are in staff-nav-text. Pages that are not built yet open the
 * "not ready yet" page, as in the patient menus.
 */
export const receptionNav: NavItem[] = [
  { page: "queue", to: "/reception/queue", icon: ListOrdered },
  { page: "payments", to: RECEPTION_PATH, icon: IndianRupee },
  { page: "walkIn", to: "/reception/walk-in", icon: UserPlus },
  { page: "refunds", to: "/reception/refunds", icon: Undo2 },
  { page: "unavailable", to: "/reception/unavailable", icon: CalendarX },
]

/** Bottom menu on phones. "More" opens the refunds, as in the design. */
export const receptionPhoneNav: NavItem[] = [
  { page: "queue", to: "/reception/queue", icon: ListOrdered },
  { page: "payments", to: RECEPTION_PATH, icon: IndianRupee },
  { page: "walkIn", to: "/reception/walk-in", icon: UserPlus },
  { page: "refunds", to: "/reception/refunds", icon: Ellipsis },
]
