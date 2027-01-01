import { cn } from "cn"
import { Languages } from "lucide-react"

import { AppButton } from "@/components/app/AppButton"
import { useLanguageStore } from "@/stores/language-store"

/** Switches between English and Telugu. Shows the language you will get. */
export function LanguageButton({ className }: { className?: string }) {
  const language = useLanguageStore((state) => state.language)
  const setLanguage = useLanguageStore((state) => state.setLanguage)
  const nextLanguage = language === "en" ? "te" : "en"

  return (
    <AppButton
      variant="outline"
      lang={nextLanguage}
      onClick={() => setLanguage(nextLanguage)}
      className={cn(
        "border-input bg-card text-foreground hover:bg-accent dark:bg-card dark:hover:bg-accent",
        className
      )}
    >
      <Languages className="size-5" aria-hidden />
      {nextLanguage === "te" ? "తెలుగు" : "English"}
    </AppButton>
  )
}
