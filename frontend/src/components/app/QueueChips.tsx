import type { ReactNode } from "react"
import type { QueuePatient } from "@shared/queue"
import { cn } from "cn"
import {
  ArrowRight,
  Check,
  Clock,
  Siren,
  Stethoscope,
  Undo2,
  UserPlus,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react"

import { formatFee } from "@/lib/booking-rows"
import type { TodayQueueText } from "@/pages/today-queue-text"

const info = "bg-info-soft text-info-soft-foreground"
const warning = "bg-warning-soft text-warning-soft-foreground"

const looks: Record<
  QueuePatient["status"],
  { icon: LucideIcon; color: string }
> = {
  NOT_ARRIVED: { icon: Clock, color: "bg-muted text-foreground" },
  CHECKED_IN: { icon: Check, color: info },
  WITH_DOCTOR: { icon: Stethoscope, color: "bg-turn text-turn-foreground" },
  SKIPPED: { icon: Undo2, color: warning },
  RETURNED: { icon: Check, color: info },
  NO_SHOW: {
    icon: X,
    color: "bg-destructive-soft text-destructive-soft-foreground",
  },
}

type StatusFields = Pick<QueuePatient, "status" | "callsBefore">

type StatusChipProps = { patient: StatusFields; text: TodayQueueText }

type FeeDueChipProps = {
  patient: Pick<QueuePatient, "feeDue">
  text: TodayQueueText
}

/** Where a patient stands in the queue. */
export function QueueStatusChip({ patient, text }: StatusChipProps) {
  const { icon, color } = looks[patient.status]
  return (
    <Chip icon={icon} color={color}>
      {getStatusName(patient, text)}
    </Chip>
  )
}

/** "₹250 due". Shows nothing when the fee is paid. */
export function FeeDueChip({ patient, text }: FeeDueChipProps) {
  if (patient.feeDue === null) return null
  return (
    <Chip icon={Wallet} color={warning}>
      {text.due(formatFee(patient.feeDue))}
    </Chip>
  )
}

const otherLooks = {
  walkIn: { icon: UserPlus, color: "bg-muted text-foreground" },
  seen: { icon: Check, color: "bg-muted text-foreground" },
  paid: { icon: Check, color: "bg-success-soft text-success-soft-foreground" },
  cancelled: looks.NO_SHOW,
}

type BookingChipProps = { look: keyof typeof otherLooks; children: string }

/** What R4 shows beside the place in the queue. */
export function BookingChip({ look, children }: BookingChipProps) {
  return <Chip {...otherLooks[look]}>{children}</Chip>
}

const callLooks = {
  next: { icon: ArrowRight, color: info },
  skipped: looks.SKIPPED,
  emergency: { icon: Siren, color: looks.NO_SHOW.color },
}

type CallChipProps = { look: keyof typeof callLooks; children: string }

/** What D1 shows beside a patient. */
export function CallChip({ look, children }: CallChipProps) {
  return <Chip {...callLooks[look]}>{children}</Chip>
}

type LookProps = { icon: LucideIcon; color: string; children: ReactNode }

function Chip({ icon: Icon, color, children }: LookProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-[3px] type-caption",
        color
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      {children}
    </span>
  )
}

function getStatusName(
  { status, callsBefore }: StatusFields,
  text: TodayQueueText
): string {
  switch (status) {
    case "NOT_ARRIVED":
      return text.notArrived
    case "CHECKED_IN":
      return text.checkedIn
    case "WITH_DOCTOR":
      return text.withDoctor
    case "SKIPPED":
      return text.skipped
    case "RETURNED":
      return callsBefore ? text.backAfter(callsBefore) : text.backNext
    case "NO_SHOW":
      return text.noShow
  }
}
