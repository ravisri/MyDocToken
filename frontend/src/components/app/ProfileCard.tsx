import type { ReactNode } from "react"
import { cn } from "cn"

import { AppButton } from "@/components/app/AppButton"

type ProfileCardProps = {
  className?: string
  children: ReactNode
}

/** White box around one part of the doctor profile. */
export function ProfileCard({ className, children }: ProfileCardProps) {
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground md:p-6",
        className
      )}
    >
      {children}
    </section>
  )
}

type CardErrorProps = {
  message: string
  retryLabel: string
  onRetry: () => void
}

/** Shown inside a card when only that part failed to load. */
export function CardError({ message, retryLabel, onRetry }: CardErrorProps) {
  return (
    <div role="status" className="flex flex-col items-start gap-3">
      <p className="type-body">{message}</p>
      <AppButton variant="secondary" onClick={onRetry}>
        {retryLabel}
      </AppButton>
    </div>
  )
}
