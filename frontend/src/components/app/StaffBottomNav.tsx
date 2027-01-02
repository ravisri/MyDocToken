import { cn } from "cn"
import { Link } from "react-router-dom"

import { getStaffNav, type StaffPage } from "@/components/app/doctor-nav"
import { staffNavText } from "@/components/app/staff-nav-text"
import { useLanguageStore } from "@/stores/language-store"

type StaffBottomNavProps = {
  /** The menu item to highlight. */
  page: StaffPage
}

/** Main menu below desktop size. StaffLayout keeps it at the bottom. */
export function StaffBottomNav({ page }: StaffBottomNavProps) {
  const text = staffNavText[useLanguageStore((state) => state.language)]
  const nav = getStaffNav(page)

  return (
    <nav
      aria-label={text[nav.label]}
      // The extra bottom padding keeps clear of the iPhone's home bar.
      className="flex border-t bg-card px-2 pt-1 pb-[calc(0.25rem+env(safe-area-inset-bottom))]"
    >
      {nav.phone.map(({ page: itemPage, to, icon: Icon }) => (
        <Link
          key={itemPage}
          to={to}
          aria-current={itemPage === page ? "page" : undefined}
          className={cn(
            "flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg text-center type-caption",
            itemPage === page ? "text-primary" : "text-muted-foreground"
          )}
        >
          <span
            className={cn(
              "rounded-full px-4 py-1",
              itemPage === page && "bg-secondary"
            )}
          >
            <Icon className="size-5" aria-hidden />
          </span>
          {text.shortPages[itemPage]}
        </Link>
      ))}
    </nav>
  )
}
