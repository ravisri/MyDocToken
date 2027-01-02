import type { ClinicRole } from "@shared/auth"
import { Outlet } from "react-router-dom"

import { useCurrentUser } from "@/api/auth"
import { findStaffClinic } from "@/lib/staff-clinic"
import { NotFoundPage } from "@/pages/NotFoundPage"

/**
 * Wraps the staff routes in router.tsx, inside RequireSignIn. Pages get their clinic with
 * useStaffClinic(). This only decides what to show. The server must still check every request.
 */
export function RequireStaff({ roles }: { roles: ClinicRole[] }) {
  const { data: user } = useCurrentUser()
  const clinic = findStaffClinic(user, roles)

  return clinic ? <Outlet context={clinic} /> : <NotFoundPage />
}
