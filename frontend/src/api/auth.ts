import type { CurrentUser, GoogleSignInRequest } from "@shared/auth"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { ApiError, apiGet, apiPost } from "@/lib/api-client"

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
