import type { CurrentUser } from "@shared/auth"
import { useOutletContext } from "react-router-dom"

import { ADMIN_CLINICS_PATH } from "@/lib/admin"

export type StaffClinic = CurrentUser["clinics"][number]

/** Opens after sign-in for people who work at a reception. */
export const RECEPTION_PATH = "/reception/queue"
export const PAYMENT_CHECKS_PATH = "/reception/payments"
export const WALK_IN_PATH = "/reception/walk-in"
/** Opens after sign-in for doctors. */
export const DOCTOR_QUEUE_PATH = "/doctor/queue"

/** R4 */
export function toBookingPage(bookingId: string) {
  return `/reception/bookings/${bookingId}`
}

/** D2 */
export function toVisitPage(bookingId: string) {
  return `/doctor/visits/${bookingId}`
}

/** R1 or R2 with the same session open. Without a session, the page chooses one. */
export function toSessionPage(path: string, sessionId: string | undefined) {
  return sessionId ? `${path}?session=${sessionId}` : path
}

/** Owners can do what the reception does. */
export function isReceptionAt({ role }: StaffClinic) {
  return role === "RECEPTIONIST" || role === "OWNER"
}

/** An owner can also be the doctor. Then their account is linked to one. */
export function isDoctorAt({ role, isDoctor }: StaffClinic) {
  return role === "DOCTOR" || (role === "OWNER" && isDoctor)
}

/**
 * Where our admins and people who work at a clinic start. undefined for everyone else.
 * Admins who also work at a clinic start as admin, until S2 lets them choose.
 */
export function findWorkplace(user: CurrentUser | null | undefined) {
  if (user?.isAdmin) {
    return { kind: "admin", path: ADMIN_CLINICS_PATH, clinic: null } as const
  }
  // The first one. Choosing between several comes with S2.
  const reception = user?.clinics.find(isReceptionAt)
  if (reception) {
    return {
      kind: "reception",
      path: RECEPTION_PATH,
      clinic: reception,
    } as const
  }
  const practice = user?.clinics.find(isDoctorAt)
  if (practice) {
    return {
      kind: "doctor",
      path: DOCTOR_QUEUE_PATH,
      clinic: practice,
    } as const
  }
  return undefined
}

/** The first page after sign-in: work for admins and clinic staff, Home for everyone else. */
export function getStartPath(user: CurrentUser) {
  return findWorkplace(user)?.path ?? "/"
}

/** The clinic of a page inside RequireStaff. */
export function useStaffClinic(): StaffClinic {
  return useOutletContext<StaffClinic>()
}
