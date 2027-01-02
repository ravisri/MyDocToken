import type {
  ClinicDraftResponse,
  SaveClinicDraftRequest,
} from "@shared/clinic-draft"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { apiGet, apiPut } from "@/lib/api-client"

const clinicDraftKey = ["clinic-draft"]

/** The clinic the user has started to add. Its "draft" is null before that. */
export function useClinicDraft() {
  return useQuery({
    queryKey: clinicDraftKey,
    queryFn: ({ signal }) =>
      apiGet<ClinicDraftResponse>("/me/clinic-draft", { signal }),
  })
}

export function useSaveClinicDraft() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: SaveClinicDraftRequest) =>
      apiPut<ClinicDraftResponse>("/me/clinic-draft", request),
    // Offline, fail at once with a message instead of waiting without one.
    networkMode: "always",
    onSuccess: async (saved) => {
      // Stop an older answer from arriving late and replacing what was saved.
      await queryClient.cancelQueries({ queryKey: clinicDraftKey })
      queryClient.setQueryData(clinicDraftKey, saved)
    },
  })
}
