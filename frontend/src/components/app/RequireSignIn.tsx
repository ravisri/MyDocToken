import { useEffect } from "react"
import { Navigate, Outlet, useLocation } from "react-router-dom"

import { useCurrentUser } from "@/api/auth"
import { AppButton } from "@/components/app/AppButton"
import {
  getPageOwner,
  isFromEarlierVisit,
  setPageOwner,
  type SignInState,
} from "@/lib/page-owner"
import { getStartPath } from "@/lib/staff-clinic"

/**
 * Wraps the private routes in router.tsx. Signed-out visitors go to the sign-in
 * page, which brings them back here afterwards. A page from before the last sign-in,
 * such as with Back, becomes the user's first page.
 * This only decides what to show. The server must still check every request.
 */
export function RequireSignIn() {
  const location = useLocation()
  const { data: user, isFetching, refetch } = useCurrentUser()
  const userId = user?.id
  const pageOwner = getPageOwner()
  const isEarlierPage = pageOwner !== undefined && isFromEarlierVisit(pageOwner)

  useEffect(() => {
    // A page that already has an owner keeps it, or is about to be replaced below.
    if (userId && !getPageOwner()) setPageOwner(userId)
  }, [userId, location.key])

  if (user) {
    // The user can also change in another tab, without a new visit in this one.
    const isOthersPage = pageOwner !== undefined && pageOwner.userId !== user.id
    if (isEarlierPage || isOthersPage) {
      return <Navigate to={getStartPath(user)} replace />
    }
    // The page itself. <Outlet /> is where React Router puts the matching child route.
    return <Outlet />
  }

  // The server answered: this visitor is signed out.
  if (user === null) {
    // After a logout, the next sign-in starts on the first page.
    if (isEarlierPage) return <Navigate to="/sign-in" replace />

    const currentPath = location.pathname + location.search + location.hash
    return (
      <Navigate
        to={`/sign-in?next=${encodeURIComponent(currentPath)}`}
        state={{ pageOwnerId: pageOwner?.userId } satisfies SignInState}
        replace
      />
    )
  }

  if (isFetching) return <CheckingMessage />

  // No answer. They may well be signed in, so do not send them to sign-in.
  return <ConnectionError onRetry={() => void refetch()} />
}

function CheckingMessage() {
  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <p role="status" className="type-body text-muted-foreground">
        Loading…
      </p>
    </main>
  )
}

function ConnectionError({ onRetry }: { onRetry: () => void }) {
  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col items-center justify-center gap-4 p-4 text-center">
      <h1 className="type-title">Could not load this page</h1>
      <p role="alert" className="type-body text-muted-foreground">
        Check your internet and try again.
      </p>
      <AppButton onClick={onRetry}>Try again</AppButton>
    </main>
  )
}
