import type { Ref } from "react"
import { cn } from "cn"
import { ListOrdered } from "lucide-react"
import { Link } from "react-router-dom"

import { appButtonSizes } from "@/components/app/AppButton"
import { TokenBird } from "@/components/app/TokenBird"
import { buttonVariants } from "@/components/ui/button"
import type { VisitRecordText } from "@/pages/visit-record-text"

type VisitSavedProps = {
  ref?: Ref<HTMLElement>
  /** Who is complete, and who is called. */
  detail: string
  queuePath: string
  text: VisitRecordText
}

/** After "Save and call": what happened, and the way back to the queue. */
export function VisitSaved({ ref, detail, queuePath, text }: VisitSavedProps) {
  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-label={`${text.recordSaved}. ${detail}`}
      className="rounded-xl bg-feather px-6 pt-6 text-center text-feather-foreground outline-none"
    >
      <h2 className="type-heading">{text.recordSaved}</h2>
      <p className="type-body wrap-break-word">{detail}</p>
      <Link
        to={queuePath}
        className={cn(
          buttonVariants(),
          appButtonSizes.large,
          "mt-4 h-auto min-h-(--control-lg) border-0 px-5 py-2 whitespace-normal"
        )}
      >
        <ListOrdered className="size-5" aria-hidden />
        {text.seeQueue}
      </Link>
      <TokenBird className="mx-auto mt-4 w-40" />
    </section>
  )
}
