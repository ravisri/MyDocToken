import type {
  ClinicQueueResponse,
  QueueAction,
  QueuePatient,
} from "@shared/queue"
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { apiGet, apiPost } from "@/lib/api-client"

/** How often to look for changes by colleagues and the doctor. */
const REFRESH_MS = 15_000

/** Also for other changes that move the queue. */
export const queueKey = (clinicId: string) => ["clinic", clinicId, "queue"]

/** Today's queue of one session. Without a session, the server chooses it. */
export function useClinicQueue(clinicId: string, sessionId: string | null) {
  return useQuery({
    queryKey: [...queueKey(clinicId), sessionId],
    queryFn: ({ signal }) =>
      apiGet<ClinicQueueResponse>(`/clinics/${clinicId}/queue`, {
        params: { sessionId: sessionId ?? undefined },
        signal,
      }),
    // Keeps the session picker in place while another session loads.
    placeholderData: keepPreviousData,
    refetchInterval: REFRESH_MS,
    refetchOnMount: "always",
  })
}

export type QueueChange = {
  patient: QueuePatient
  /** "undo" takes back the last change. It works for a few seconds only. */
  action: QueueAction | "undo"
}

/** Stays pending until the new list is here, because one change can move several patients. */
export function useChangeQueue(clinicId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ patient, action }: QueueChange) => {
      const path = action === "undo" ? "undo-queue" : action
      return apiPost<void>(
        `/clinics/${clinicId}/bookings/${patient.bookingId}/${path}`
      )
    },
    // Offline, fail at once with a message instead of waiting without one.
    networkMode: "always",
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queueKey(clinicId) }),
    // A colleague may have been faster, or only the answer was lost.
    onError: () =>
      void queryClient.invalidateQueries({ queryKey: queueKey(clinicId) }),
  })
}
