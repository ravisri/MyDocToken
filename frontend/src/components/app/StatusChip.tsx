import type { Booking } from "@shared/bookings"
import { cn } from "cn"
import { CircleAlert, Clock, Hourglass } from "lucide-react"

import { paymentStatusText } from "@/pages/payment-status-text"
import { useLanguageStore } from "@/stores/language-store"

const looks = {
  pending: {
    icon: Clock,
    color: "bg-warning-soft text-warning-soft-foreground",
  },
  rejected: {
    icon: CircleAlert,
    color: "bg-destructive-soft text-destructive-soft-foreground",
  },
  expired: { icon: Hourglass, color: "bg-muted text-foreground" },
}

/** "Pending", "Rejected" or "Expired": where a UPI payment stands. */
export function StatusChip({ status }: { status: Booking["status"] }) {
  const text = paymentStatusText[useLanguageStore((state) => state.language)]
  const name = getName(status)
  const { icon: Icon, color } = looks[name]

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-[3px] type-caption",
        color
      )}
    >
      <Icon className="size-4" aria-hidden />
      {text[name]}
    </span>
  )
}

function getName(status: Booking["status"]): keyof typeof looks {
  if (status === "PAYMENT_PENDING") return "pending"
  return status === "PAYMENT_REJECTED" ? "rejected" : "expired"
}
