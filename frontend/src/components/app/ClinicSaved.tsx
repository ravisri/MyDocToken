import { useEffect, useRef, type ReactNode } from "react"
import { Check } from "lucide-react"

type ClinicSavedProps = {
  title: string
  detail: string
  /** What the owner can do next. */
  children: ReactNode
}

/** Takes the place of the form on O1 and O2, when that step is done. */
export function ClinicSaved({ title, detail, children }: ClinicSavedProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  // The button that was pressed is gone. Moving the focus here also reads the news out, and scrolls to it.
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
          {title}
        </h2>
        <p className="type-body">{detail}</p>
      </div>
      {children}
    </section>
  )
}
