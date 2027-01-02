import type { ReactNode } from "react"

import { PatientBottomNav } from "@/components/app/PatientBottomNav"
import { PatientFooter } from "@/components/app/PatientFooter"
import { PatientHeader } from "@/components/app/PatientHeader"

type PatientLayoutProps = {
  /** The menu item to highlight. Left out on pages that are not in the menu. */
  section?: "home" | "bookings"
  /** Main button of the page. On phones it takes the place of the bottom menu. */
  actionBar?: ReactNode
  children: ReactNode
}

/** Menus around a patient page. Desktop: top menu and footer. Phone: bottom menu. */
export function PatientLayout({
  section,
  actionBar,
  children,
}: PatientLayoutProps) {
  return (
    <div className="flex min-h-svh flex-col">
      <PatientHeader section={section} />
      <div className="grow">{children}</div>
      <PatientFooter />
      {actionBar ? (
        // The extra bottom padding keeps clear of the iPhone's home bar.
        <div className="sticky bottom-0 z-10 bg-card px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] text-card-foreground shadow-float md:hidden">
          {actionBar}
        </div>
      ) : (
        <PatientBottomNav section={section} />
      )}
    </div>
  )
}
