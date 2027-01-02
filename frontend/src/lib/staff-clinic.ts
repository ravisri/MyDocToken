import type { ClinicRole, CurrentUser } from "@shared/auth"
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
export const receptionRoles: ClinicRole[] = ["RECEPTIONIST", "OWNER"]
/** Owners who are also doctors come with S2: a person has one role at each clinic. */
export const doctorRoles: ClinicRole[] = ["DOCTOR"]

/** The first clinic where the user has one of these roles. Choosing between several comes with S2. */
export function findStaffClinic(
  user: CurrentUser | null | undefined,
  roles: ClinicRole[]
): StaffClinic | undefined {
  return user?.clinics.find(({ role }) => roles.includes(role))
}

/**
 * Where our admins and people who work at a clinic start. undefined for everyone else.
 * Admins who also work at a clinic start as admin, until S2 lets them choose.
 */
export function findWorkplace(user: CurrentUser | null | undefined) {
  if (user?.isAdmin) {
    return { kind: "admin", path: ADMIN_CLINICS_PATH, clinic: null } as const
  }
  const reception = findStaffClinic(user, receptionRoles)
  if (reception) {
    return {
      kind: "reception",
      path: RECEPTION_PATH,
      clinic: reception,
    } as const
  }
  const practice = findStaffClinic(user, doctorRoles)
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
