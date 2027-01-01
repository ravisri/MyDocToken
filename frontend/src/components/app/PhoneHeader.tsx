import type { MouseEventHandler } from "react"
import { ArrowLeft } from "lucide-react"
import { Link } from "react-router-dom"

import { LanguageButton } from "@/components/app/LanguageButton"

type PhoneHeaderProps = {
  backTo: string
  backLabel: string
  onBackClick?: MouseEventHandler<HTMLAnchorElement>
}

/** Back, app name and language. Phones only: on desktop, PatientLayout shows the top menu. */
export function PhoneHeader({
  backTo,
  backLabel,
  onBackClick,
}: PhoneHeaderProps) {
  return (
    <header className="flex items-center gap-3 md:hidden">
      <Link
        to={backTo}
        onClick={onBackClick}
        aria-label={backLabel}
        className="flex size-(--control) shrink-0 items-center justify-center rounded-full bg-card text-card-foreground hover:bg-accent"
      >
        <ArrowLeft className="size-5" aria-hidden />
      </Link>
      <p className="grow type-heading">MyDocToken</p>
      <LanguageButton className="border-transparent px-4 max-[22rem]:[&>svg]:hidden" />
    </header>
  )
}
