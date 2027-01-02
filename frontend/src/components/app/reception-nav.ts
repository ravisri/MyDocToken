import {
  CalendarX,
  Ellipsis,
  IndianRupee,
  ListOrdered,
  Undo2,
  UserPlus,
  type LucideIcon,
} from "lucide-react"

import {
  PAYMENT_CHECKS_PATH,
  RECEPTION_PATH,
  WALK_IN_PATH,
} from "@/lib/staff-clinic"

export type ReceptionPage =
  "queue" | "payments" | "walkIn" | "refunds" | "unavailable"

export type NavItem<Page> = { page: Page; to: string; icon: LucideIcon }

/**
 * Side menu on desktop. Words are in staff-nav-text. Pages that are not built yet open the
 * "not ready yet" page, as in the patient menus.
 */
export const receptionNav: NavItem<ReceptionPage>[] = [
  { page: "queue", to: RECEPTION_PATH, icon: ListOrdered },
  { page: "payments", to: PAYMENT_CHECKS_PATH, icon: IndianRupee },
  { page: "walkIn", to: WALK_IN_PATH, icon: UserPlus },
  { page: "refunds", to: "/reception/refunds", icon: Undo2 },
  { page: "unavailable", to: "/reception/unavailable", icon: CalendarX },
]

/** Bottom menu on phones. "More" opens the refunds, as in the design. */
export const receptionPhoneNav: NavItem<ReceptionPage>[] = [
  { page: "queue", to: RECEPTION_PATH, icon: ListOrdered },
  { page: "payments", to: PAYMENT_CHECKS_PATH, icon: IndianRupee },
  { page: "walkIn", to: WALK_IN_PATH, icon: UserPlus },
  { page: "refunds", to: "/reception/refunds", icon: Ellipsis },
]
