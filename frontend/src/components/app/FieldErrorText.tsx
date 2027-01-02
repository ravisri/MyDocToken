import type { ReactNode } from "react"
import { cn } from "cn"
import { CircleAlert } from "lucide-react"

type FieldErrorTextProps = { className?: string; children: ReactNode }

/** What is wrong with a field. The element around it has the id or the alert role. */
export function FieldErrorText({ className, children }: FieldErrorTextProps) {
  return (
    <span
      className={cn(
        "mt-2 flex items-center gap-2 type-caption text-destructive",
        className
      )}
    >
      <CircleAlert className="size-4 shrink-0" aria-hidden />
      <span className="min-w-0">{children}</span>
    </span>
  )
}
