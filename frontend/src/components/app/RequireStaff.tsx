import { Outlet } from "react-router-dom"

import { useCurrentUser } from "@/api/auth"
import type { StaffClinic } from "@/lib/staff-clinic"
import { NotFoundPage } from "@/pages/NotFoundPage"

/**
 * Wraps the staff routes in router.tsx, inside RequireSignIn. Pages get their clinic with
 * useStaffClinic(). This only decides what to show. The server must still check every request.
 */
export function RequireStaff({
  canOpen,
}: {
  canOpen: (clinic: StaffClinic) => boolean
}) {
  const { data: user } = useCurrentUser()
  // The first one. Choosing between several comes with S2.
  const clinic = user?.clinics.find(canOpen)

  return clinic ? <Outlet context={clinic} /> : <NotFoundPage />
}
