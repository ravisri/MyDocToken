import type { LiveQueue } from "@shared/live-queue"
import { useQuery, useQueryClient } from "@tanstack/react-query"

import { bookingKey } from "@/api/bookings"
import { ApiError, apiGet } from "@/lib/api-client"

/** How often to look where the queue is, like the pages of the clinic. */
const REFRESH_MS = 15_000

type LiveQueueOptions = {
  /** Only a confirmed booking of today has a place in the queue. */
  enabled: boolean
  /** Also while another tab or app is in front. For the alert of P10. */
  inBackground?: boolean
}

/** Today's queue as the patient of this booking sees it. */
export function useLiveQueue(
  bookingId: string,
  { enabled, inBackground = false }: LiveQueueOptions
) {
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: ["live-queue", bookingId],
    queryFn: async ({ signal }) => {
      try {
        return await apiGet<LiveQueue>(
          `/bookings/${encodeURIComponent(bookingId)}/queue`,
          { signal }
        )
      } catch (error) {
        // The visit is over, or the booking was cancelled: what we know about it is old.
        if (isQueueNotOpen(error)) {
          void queryClient.invalidateQueries({
            queryKey: bookingKey(bookingId),
          })
        }
        throw error
      }
    },
    enabled,
    refetchInterval: REFRESH_MS,
    refetchIntervalInBackground: inBackground,
    refetchOnMount: "always",
  })
}

/** This booking has no place in today's queue any more. */
export function isQueueNotOpen(error: unknown): boolean {
  return error instanceof ApiError && error.code === "QUEUE_NOT_OPEN"
}
