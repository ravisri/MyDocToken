import { cn } from "cn"
import { Navigation, type LucideIcon } from "lucide-react"

import { appButtonSizes } from "@/components/app/AppButton"
import { directionsLinkText } from "@/components/app/directions-link-text"
import { buttonVariants } from "@/components/ui/button"
import { DIRECTIONS_URL } from "@/lib/env"
import { useLanguageStore } from "@/stores/language-store"

type DirectionsLinkProps = {
  clinic: { latitude: number; longitude: number }
  variant: "default" | "secondary" | "outline"
  /** Shorter words, where the button is narrow. */
  label?: string
  icon?: LucideIcon
  className?: string
}

/** Opens the way to the clinic in a map. Hidden when no map address is set. */
export function DirectionsLink({
  clinic,
  variant,
  label,
  icon: Icon = Navigation,
  className,
}: DirectionsLinkProps) {
  const text = directionsLinkText[useLanguageStore((state) => state.language)]
  const url = DIRECTIONS_URL.replace("{lat}", String(clinic.latitude)).replace(
    "{lng}",
    String(clinic.longitude)
  )
  if (!url) return null

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className={cn(
        buttonVariants({ variant }),
        appButtonSizes.default,
        className
      )}
    >
      <Icon className="size-5" aria-hidden />
      {label ?? text.directions}
      <span className="sr-only">({text.newTab})</span>
    </a>
  )
}
