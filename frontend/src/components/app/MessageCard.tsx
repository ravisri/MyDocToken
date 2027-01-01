import type { ReactNode } from "react"
import { Hospital } from "lucide-react"

type MessageCardProps = {
  title: string
  detail?: string
  children?: ReactNode
}

/** Shown in place of a list: nothing found, or loading failed. Buttons go in children. */
export function MessageCard({ title, detail, children }: MessageCardProps) {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-3 rounded-xl border bg-card px-4 py-6 text-center"
    >
      <span className="flex size-16 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
        <Hospital className="size-7" aria-hidden />
      </span>
      <h3 className="type-heading wrap-anywhere">{title}</h3>
      {detail && <p className="type-body">{detail}</p>}
      {children}
    </div>
  )
}
