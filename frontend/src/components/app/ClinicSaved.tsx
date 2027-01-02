import { useEffect, useRef } from "react"
import { cn } from "cn"
import { ArrowRight, Check } from "lucide-react"
import { Link } from "react-router-dom"

import { AppButton, appButtonSizes } from "@/components/app/AppButton"
import { buttonVariants } from "@/components/ui/button"
import { CLINIC_SETUP_PATH } from "@/lib/clinic-setup"
import type { StartClinicText } from "@/pages/start-clinic-text"

type ClinicSavedProps = {
  clinicName: string
  text: StartClinicText
  onChange: () => void
}

/** Takes the place of the form after saving. */
export function ClinicSaved({ clinicName, text, onChange }: ClinicSavedProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  // The save button is gone. Moving the focus here also reads the news out, and scrolls to it.
  useEffect(() => headingRef.current?.focus(), [])

  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-6 text-card-foreground">
      <span className="flex size-14 items-center justify-center rounded-full bg-success-soft text-success-soft-foreground">
        <Check className="size-6" aria-hidden />
      </span>
      <div>
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="scroll-mt-24 type-heading wrap-anywhere outline-none"
        >
          {text.saved(clinicName)}
        </h2>
        <p className="type-body">{text.savedDetail}</p>
      </div>
      <Link
        to={CLINIC_SETUP_PATH}
        className={cn(buttonVariants(), appButtonSizes.default)}
      >
        {text.completeProfile}
        <ArrowRight className="size-5" aria-hidden />
      </Link>
      <AppButton variant="ghost" onClick={onChange} className="text-primary">
        {text.change}
      </AppButton>
    </section>
  )
}
