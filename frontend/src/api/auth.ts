import type {
  CurrentUser,
  GoogleSignInRequest,
  SampleAccount,
  SampleSignInRequest,
} from "@shared/auth"
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query"

import { ApiError, apiGet, apiPost } from "@/lib/api-client"
import { startNewVisit } from "@/lib/page-owner"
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

/** The next person on this device must not see the last person's data. */
function forgetPersonalData(queryClient: QueryClient) {
  queryClient.removeQueries({
    predicate: (query) => query.queryKey[0] !== currentUserKey[0],
  })
}

async function rememberUser(queryClient: QueryClient, user: CurrentUser) {
  // Stop an older "signed out" answer from arriving late and replacing the user.
  await queryClient.cancelQueries({ queryKey: currentUserKey })
  // A session that ended by itself leaves data behind. Logout already cleared it.
  forgetPersonalData(queryClient)
  startNewVisit()
  queryClient.setQueryData(currentUserKey, user)
}

/** Sends Google's one-time code to our API, then remembers the returned user. */
export function useSignIn() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: GoogleSignInRequest) =>
      apiPost<CurrentUser>("/auth/google", request),
    onSuccess: (user) => rememberUser(queryClient, user),
  })
}

/** Development only: the people SampleSignIn offers. Empty when the backend has it off. */
export function useSampleAccounts() {
  return useQuery({
    queryKey: ["sample-accounts"],
    queryFn: ({ signal }) =>
      apiGet<SampleAccount[]>("/auth/sample-accounts", { signal }),
  })
}

/** Development only: signs in without Google. */
export function useSampleSignIn() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: SampleSignInRequest) =>
      apiPost<CurrentUser>("/auth/sample", request),
    onSuccess: (user) => rememberUser(queryClient, user),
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
      // Before the user is gone, so that RequireSignIn knows this was a logout.
      startNewVisit()
      queryClient.setQueryData(currentUserKey, null)

      forgetPersonalData(queryClient)
      useLocationStore.setState({ area: null, coordinates: null })
      usePaymentStore.setState({ openedBookingId: null })
    },
  })
}
