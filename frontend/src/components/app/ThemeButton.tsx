import { cn } from "cn"
import { Moon, Sun } from "lucide-react"

import { AppButton } from "@/components/app/AppButton"
import { patientNavText } from "@/components/app/patient-nav-text"
import { useTheme } from "@/components/theme-provider"
import { useLanguageStore } from "@/stores/language-store"

/** Switches between light and dark. Shows the look you will get. */
export function ThemeButton({ className }: { className?: string }) {
  const language = useLanguageStore((state) => state.language)
  const { setTheme } = useTheme()

  // The saved theme can be "system", so look at what is on screen instead.
  function switchTheme() {
    const isDark = document.documentElement.classList.contains("dark")
    setTheme(isDark ? "light" : "dark")
  }

  return (
    <AppButton
      variant="outline"
      aria-label={patientNavText[language].changeTheme}
      onClick={switchTheme}
      className={cn(
        "w-(--control) border-input bg-card px-0 text-foreground hover:bg-accent dark:bg-card dark:hover:bg-accent",
        className
      )}
    >
      <Moon className="size-5 dark:hidden" aria-hidden />
      <Sun className="hidden size-5 dark:block" aria-hidden />
    </AppButton>
  )
}
