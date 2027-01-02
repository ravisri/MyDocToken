import type { ClinicRole, CurrentUser } from "@shared/auth"
import { useOutletContext } from "react-router-dom"

export type StaffClinic = CurrentUser["clinics"][number]

/** Opens after sign-in for people who work at a reception. */
export const RECEPTION_PATH = "/reception/queue"
export const PAYMENT_CHECKS_PATH = "/reception/payments"
export const WALK_IN_PATH = "/reception/walk-in"

/** R4 */
export function toBookingPage(bookingId: string) {
  return `/reception/bookings/${bookingId}`
}

/** R1 or R2 with the same session open. Without a session, the page chooses one. */
export function toSessionPage(path: string, sessionId: string | undefined) {
  return sessionId ? `${path}?session=${sessionId}` : path
}

/** Owners can do what the reception does. */
export const receptionRoles: ClinicRole[] = ["RECEPTIONIST", "OWNER"]

/** The first clinic where the user has one of these roles. Choosing between several comes with S2. */
export function findStaffClinic(
  user: CurrentUser | null | undefined,
  roles: ClinicRole[]
): StaffClinic | undefined {
  return user?.clinics.find(({ role }) => roles.includes(role))
}

/** The clinic of a page inside RequireStaff. */
export function useStaffClinic(): StaffClinic {
  return useOutletContext<StaffClinic>()
}
