import type {
  Call,
  CallAction,
  CallRequest,
  DoctorQueueResponse,
  UndoCallRequest,
} from "@shared/doctor-queue"
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { visitsKey } from "@/api/visits"
import { apiGet, apiPost } from "@/lib/api-client"

/** How often to look for patients that the reception checked in. */
const REFRESH_MS = 15_000

const doctorQueueKey = (clinicId: string) => [
  "clinic",
  clinicId,
  "doctor-queue",
]

/** Today's queue of the signed-in doctor. Without a session, the server chooses it. */
export function useDoctorQueue(
  clinicId: string,
  sessionId: string | null,
  { enabled = true } = {}
) {
  return useQuery({
    enabled,
    queryKey: [...doctorQueueKey(clinicId), sessionId],
    queryFn: ({ signal }) =>
      apiGet<DoctorQueueResponse>(`/clinics/${clinicId}/doctor-queue`, {
        params: { sessionId: sessionId ?? undefined },
        signal,
      }),
    // Keeps the session picker in place while another session loads.
    placeholderData: keepPreviousData,
    refetchInterval: REFRESH_MS,
    refetchOnMount: "always",
  })
}

type CallChange = { sessionId: string } & (
  | ({ action: CallAction } & CallRequest)
  /** Takes back the last call. It works for a few seconds only. */
  | { action: "undo"; id: string }
)

/** Stays pending until the new queue is here, because one call moves several patients. */
export function useCallPatient(clinicId: string) {
  const queryClient = useQueryClient()
  function refresh() {
    void queryClient.invalidateQueries({ queryKey: visitsKey(clinicId) })
    return queryClient.invalidateQueries({ queryKey: doctorQueueKey(clinicId) })
  }

  return useMutation({
    mutationFn: async (change: CallChange): Promise<Call | null> => {
      const path = `/clinics/${clinicId}/sessions/${change.sessionId}`
      if (change.action === "undo") {
        const request: UndoCallRequest = { id: change.id }
        await apiPost<void>(`${path}/undo-call`, request)
        return null
      }
      const { currentId, callId } = change
      const request: CallRequest = { currentId, callId }
      return apiPost<Call>(`${path}/${change.action}`, request)
    },
    // Offline, fail at once with a message instead of waiting without one.
    networkMode: "always",
    onSuccess: refresh,
    // The reception may have been faster, or only the answer was lost.
    onError: () => void refresh(),
  })
}
