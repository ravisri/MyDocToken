import { cn } from "cn"
import { Send } from "lucide-react"

import { appButtonSizes } from "@/components/app/AppButton"
import { directionsLinkText } from "@/components/app/directions-link-text"
import { buttonVariants } from "@/components/ui/button"
import { DIRECTIONS_URL } from "@/lib/env"
import { useLanguageStore } from "@/stores/language-store"

type DirectionsLinkProps = {
  clinic: { latitude: number; longitude: number }
  variant: "default" | "secondary"
  className?: string
}

/** Opens the way to the clinic in a map. Hidden when no map address is set. */
export function DirectionsLink({
  clinic,
  variant,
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
      <Send className="size-5" aria-hidden />
      {text.directions}
      <span className="sr-only">({text.newTab})</span>
    </a>
  )
}
