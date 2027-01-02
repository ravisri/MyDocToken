import { cn } from "cn"
import { CalendarDays, House, UserRound } from "lucide-react"
import { Link } from "react-router-dom"

import { patientNavText } from "@/components/app/patient-nav-text"
import { useLanguageStore } from "@/stores/language-store"

const navItems = [
  { key: "home", to: "/", icon: House },
  { key: "bookings", to: "/bookings", icon: CalendarDays },
  { key: "profile", to: "/profile", icon: UserRound },
] as const

type PatientBottomNavProps = {
  /** The menu item to highlight. */
  section?: (typeof navItems)[number]["key"]
}

/** Main menu on phones. It stays at the bottom while the page scrolls. */
export function PatientBottomNav({ section }: PatientBottomNavProps) {
  const language = useLanguageStore((state) => state.language)
  const text = patientNavText[language]

  return (
    <nav
      aria-label={text.mainMenu}
      // The extra bottom padding keeps clear of the iPhone's home bar.
      className="sticky bottom-0 z-10 flex bg-card px-2 pt-1 pb-[calc(0.25rem+env(safe-area-inset-bottom))] shadow-float md:hidden"
    >
      {navItems.map(({ key, to, icon: Icon }) => (
        <Link
          key={key}
          to={to}
          aria-current={key === section ? "true" : undefined}
          className={cn(
            "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg type-caption",
            key === section ? "text-primary" : "text-muted-foreground"
          )}
        >
          <span
            className={cn(
              "rounded-full px-5 py-1",
              key === section && "bg-secondary"
            )}
          >
            <Icon className="size-5" aria-hidden />
          </span>
          {text[key]}
        </Link>
      ))}
    </nav>
  )
}
