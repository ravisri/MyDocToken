import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query"

import { currentUserKey } from "@/api/auth"

import { ApiError } from "./api-client"

/** When any API call says the session has ended, RequireSignIn sees null and redirects. */
function handleApiError(error: Error) {
  if (error instanceof ApiError && error.code === "UNAUTHENTICATED") {
    queryClient.setQueryData(currentUserKey, null)
  }
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleApiError }),
  mutationCache: new MutationCache({ onError: handleApiError }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Retrying helps when the server is waking up, not when the request itself is wrong (4xx).
      retry: (failureCount, error) => {
        const isRequestError =
          error instanceof ApiError && error.status >= 400 && error.status < 500
        return !isRequestError && failureCount < 2
      },
    },
  },
})
