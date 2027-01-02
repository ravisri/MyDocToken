import { Outlet } from "react-router-dom"

import { useCurrentUser } from "@/api/auth"
import { NotFoundPage } from "@/pages/NotFoundPage"

/**
 * Wraps the admin routes in router.tsx, inside RequireSignIn. This only decides what to show.
 * The server must still check every request.
 */
export function RequireAdmin() {
  const { data: user } = useCurrentUser()

  return user?.isAdmin ? <Outlet /> : <NotFoundPage />
}
