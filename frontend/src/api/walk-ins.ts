import type {
  AddWalkInRequest,
  KnownPatientsResponse,
  WalkIn,
  WalkInSessionsResponse,
} from "@shared/walk-ins"
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query"

import { queueKey } from "@/api/queue"
import { apiGet, apiPost } from "@/lib/api-client"

/** How often to look for tokens given to others. */
const REFRESH_MS = 15_000

/** Also for other changes that free or take a seat. */
export const sessionsKey = (clinicId: string) => [
  "clinic",
  clinicId,
  "walk-in-sessions",
]

/** Today's sessions, with the next token of each. */
export function useWalkInSessions(clinicId: string) {
  return useQuery({
    queryKey: sessionsKey(clinicId),
    queryFn: ({ signal }) =>
      apiGet<WalkInSessionsResponse>(`/clinics/${clinicId}/walk-ins/sessions`, {
        signal,
      }),
    refetchInterval: REFRESH_MS,
    refetchOnMount: "always",
  })
}

/** People who came before with this number. null while the number is not complete. */
export function useKnownPatients(clinicId: string, phone: string | null) {
  return useQuery({
    queryKey: ["clinic", clinicId, "patients", phone],
    queryFn: ({ signal }) =>
      apiGet<KnownPatientsResponse>(`/clinics/${clinicId}/patients`, {
        params: { phone: phone ?? undefined },
        signal,
      }),
    enabled: phone !== null,
  })
}

export function useAddWalkIn(clinicId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: AddWalkInRequest) =>
      apiPost<WalkIn>(`/clinics/${clinicId}/walk-ins`, request),
    // Offline, fail at once with a message instead of waiting without one.
    networkMode: "always",
    // Also after an error: the session may be full, or only the answer was lost.
    onSettled: () => refreshClinicDay(queryClient, clinicId),
  })
}

/** Works for a few seconds only. */
export function useUndoWalkIn(clinicId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ bookingId }: WalkIn) =>
      apiPost<void>(`/clinics/${clinicId}/walk-ins/${bookingId}/undo`),
    networkMode: "always",
    onSettled: () => refreshClinicDay(queryClient, clinicId),
  })
}

/** Returns nothing, so the page does not wait for the new lists. */
function refreshClinicDay(queryClient: QueryClient, clinicId: string) {
  void queryClient.invalidateQueries({ queryKey: sessionsKey(clinicId) })
  void queryClient.invalidateQueries({ queryKey: queueKey(clinicId) })
  void queryClient.invalidateQueries({
    queryKey: ["clinic", clinicId, "patients"],
  })
}
