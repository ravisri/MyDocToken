import type { CurrentUser, GoogleSignInRequest } from "@shared/auth"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { ApiError, apiGet, apiPost } from "@/lib/api-client"
import { useLocationStore } from "@/stores/location-store"
import { usePaymentStore } from "@/stores/payment-store"

/** Where the signed-in user is kept in the query cache. */
export const currentUserKey = ["me"]

async function getCurrentUser(signal: AbortSignal) {
  try {
    return await apiGet<CurrentUser>("/me", { signal })
  } catch (error) {
    // Being signed out is a normal answer, not a failure.
    if (error instanceof ApiError && error.code === "UNAUTHENTICATED") {
      return null
    }
    throw error
  }
}

/** data is the user when signed in, null when signed out, undefined while loading. */
export function useCurrentUser() {
  return useQuery({
    queryKey: currentUserKey,
    queryFn: ({ signal }) => getCurrentUser(signal),
  })
}

/** Sends Google's one-time code to our API, then remembers the returned user. */
export function useSignIn() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: GoogleSignInRequest) =>
      apiPost<CurrentUser>("/auth/google", request),
    onSuccess: async (user) => {
      // Stop an older "signed out" answer from arriving late and replacing the user.
      await queryClient.cancelQueries({ queryKey: currentUserKey })
      queryClient.setQueryData(currentUserKey, user)
    },
  })
}

/** Ends the session on the server, then forgets this person's data in the browser. */
export function useSignOut() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => apiPost<void>("/auth/logout"),
    onSuccess: async () => {
      // Stop an older "signed in" answer from arriving late and restoring the user.
      await queryClient.cancelQueries()
      queryClient.setQueryData(currentUserKey, null)

      // The next person on this device must not see the last person's data.
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== currentUserKey[0],
      })
      useLocationStore.setState({ area: null, coordinates: null })
      usePaymentStore.setState({ openedBookingId: null })
    },
  })
}
