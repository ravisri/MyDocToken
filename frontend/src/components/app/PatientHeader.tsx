import { cn } from "cn"
import { CalendarDays, CircleHelp, House } from "lucide-react"
import { Link } from "react-router-dom"

import { LanguageButton } from "@/components/app/LanguageButton"
import { LogoutButton } from "@/components/app/LogoutButton"
import { patientNavText } from "@/components/app/patient-nav-text"
import { ThemeButton } from "@/components/app/ThemeButton"
import { useLanguageStore } from "@/stores/language-store"

const navItems = [
  { key: "home", to: "/", icon: House },
  { key: "bookings", to: "/bookings", icon: CalendarDays },
  { key: "help", to: "/help", icon: CircleHelp },
] as const

type PatientHeaderProps = {
  /** The menu item to highlight. */
  section?: (typeof navItems)[number]["key"]
}

/** Top menu of the patient pages. Desktop only; phones get their own header. */
export function PatientHeader({ section }: PatientHeaderProps) {
  const language = useLanguageStore((state) => state.language)
  const text = patientNavText[language]

  return (
    <header className="hidden bg-card text-card-foreground md:block">
      <div className="mx-auto flex max-w-300 flex-wrap items-center gap-x-4 gap-y-2 px-6 py-3 lg:gap-x-8">
        <p className="type-heading">MyDocToken</p>
        <nav
          aria-label={text.mainMenu}
          className="flex grow flex-wrap items-center gap-2"
        >
          {navItems.map(({ key, to, icon: Icon }) => (
            <Link
              key={key}
              to={to}
              aria-current={key === section ? "true" : undefined}
              className={cn(
                "flex min-h-(--control) items-center gap-2 rounded-lg px-2 type-label lg:px-4",
                key === section
                  ? "bg-secondary text-secondary-foreground"
                  : "hover:bg-accent"
              )}
            >
              <Icon className="size-5 shrink-0" aria-hidden />
              {text[key]}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LanguageButton />
          <ThemeButton />
          <LogoutButton />
        </div>
      </div>
    </header>
  )
}
