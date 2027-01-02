import type {
  SavedVisit,
  SaveVisitRequest,
  VisitResponse,
} from "@shared/visits"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { apiGet, apiPut } from "@/lib/api-client"

export const visitsKey = (clinicId: string) => ["clinic", clinicId, "visits"]

const toPath = (clinicId: string, bookingId: string) =>
  `/clinics/${clinicId}/visits/${bookingId}`

/** One visit, for the doctor of the session. */
export function useVisit(clinicId: string, bookingId: string) {
  return useQuery({
    queryKey: [...visitsKey(clinicId), bookingId],
    queryFn: ({ signal }) =>
      apiGet<VisitResponse>(toPath(clinicId, bookingId), { signal }),
    // The form starts with this record, so it must never be an old copy.
    gcTime: 0,
  })
}

export function useSaveVisit(clinicId: string, bookingId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (record: SaveVisitRequest) =>
      apiPut<SavedVisit>(toPath(clinicId, bookingId), record),
    // Offline, fail at once with a message instead of waiting without one.
    networkMode: "always",
    // After an error too: the day may be over, or only the answer was lost.
    onSettled: () =>
      void queryClient.invalidateQueries({
        queryKey: [...visitsKey(clinicId), bookingId],
      }),
  })
}
