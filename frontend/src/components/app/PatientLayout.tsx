import type { ReactNode } from "react"

import { PatientBottomNav } from "@/components/app/PatientBottomNav"
import { PatientFooter } from "@/components/app/PatientFooter"
import { PatientHeader } from "@/components/app/PatientHeader"

type PatientLayoutProps = {
  /** The menu item to highlight. */
  section: "home" | "bookings"
  children: ReactNode
}

/** Menus around a patient page. Desktop: top menu and footer. Phone: bottom menu. */
export function PatientLayout({ section, children }: PatientLayoutProps) {
  return (
    <div className="flex min-h-svh flex-col">
      <PatientHeader section={section} />
      <div className="grow">{children}</div>
      <PatientFooter />
      <PatientBottomNav section={section} />
    </div>
  )
}
