import type { ReactNode } from "react"
import { CircleAlert } from "lucide-react"

/** What is wrong with a field. The element around it has the id or the alert role. */
export function FieldErrorText({ children }: { children: ReactNode }) {
  return (
    <span className="mt-2 flex items-center gap-2 type-caption text-destructive">
      <CircleAlert className="size-4 shrink-0" aria-hidden />
      <span className="min-w-0">{children}</span>
    </span>
  )
}
