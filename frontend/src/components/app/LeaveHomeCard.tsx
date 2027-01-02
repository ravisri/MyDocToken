import type { Booking } from "@shared/bookings"
import { cn } from "cn"
import { Bell } from "lucide-react"
import { Link } from "react-router-dom"

import { appButtonSizes } from "@/components/app/AppButton"
import { ProfileCard } from "@/components/app/ProfileCard"
import { buttonVariants } from "@/components/ui/button"
import { toLiveQueuePath } from "@/lib/queue-stage"
import { tokenText } from "@/pages/token-text"
import { useLanguageStore } from "@/stores/language-store"

/** P9: "When to leave home". The alert works only while P10 is open, so this leads there. */
export function LeaveHomeCard({ booking }: { booking: Booking }) {
  const text = tokenText[useLanguageStore((state) => state.language)]

  return (
    <ProfileCard className="gap-3 md:order-1 md:gap-5">
      <div className="flex items-center gap-3">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-dusk text-dusk-foreground">
          <Bell className="size-6" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 className="type-heading">{text.leaveTitle}</h2>
          <p className="type-caption text-muted-foreground">
            {text.leaveDetail}
          </p>
        </div>
      </div>
      <Link
        to={toLiveQueuePath(booking)}
        className={cn(
          buttonVariants({ variant: "secondary" }),
          appButtonSizes.default
        )}
      >
        {text.leaveLink}
      </Link>
    </ProfileCard>
  )
}
