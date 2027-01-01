import { QueryClient } from "@tanstack/react-query"

import { ApiError } from "./api-client"

export const queryClient = new QueryClient({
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
