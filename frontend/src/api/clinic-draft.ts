import type {
  ClinicDraftResponse,
  SaveClinicDraftRequest,
  SaveClinicProfileRequest,
} from "@shared/clinic-draft"
import { CERTIFICATE_NAME_MAX } from "@shared/clinic-profile"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { apiGet, apiPost, apiPostForm, apiPut } from "@/lib/api-client"

const clinicDraftKey = ["clinic-draft"]

/** The clinic the user has started to add. Its "draft" is null before that. */
export function useClinicDraft() {
  return useQuery({
    queryKey: clinicDraftKey,
    queryFn: ({ signal }) =>
      apiGet<ClinicDraftResponse>("/me/clinic-draft", { signal }),
  })
}

/** O1 */
export function useSaveClinicDraft() {
  return useDraftChange((request: SaveClinicDraftRequest) =>
    apiPut<ClinicDraftResponse>("/me/clinic-draft", request)
  )
}

/** O2, finished or not. */
export function useSaveClinicProfile() {
  return useDraftChange((request: SaveClinicProfileRequest) =>
    apiPut<ClinicDraftResponse>("/me/clinic-draft/profile", request)
  )
}

/** O2. Saves too. */
export function useSendClinic() {
  return useDraftChange((request: SaveClinicProfileRequest) =>
    apiPost<ClinicDraftResponse>("/me/clinic-draft/send", request)
  )
}

export function useUploadCertificate() {
  return useDraftChange((file: File) => {
    const form = new FormData()
    // First, so the server knows the name before the file arrives.
    form.set("name", file.name.slice(-CERTIFICATE_NAME_MAX))
    form.set("certificate", file)
    return apiPostForm<ClinicDraftResponse>(
      "/me/clinic-draft/certificate",
      form
    )
  })
}

/** Every change of the draft answers with all of it. */
function useDraftChange<Request>(
  sendChange: (request: Request) => Promise<ClinicDraftResponse>
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: sendChange,
    // Offline, fail at once with a message instead of waiting without one.
    networkMode: "always",
    onSuccess: async (saved) => {
      // Stop an older answer from arriving late and replacing what was saved.
      await queryClient.cancelQueries({ queryKey: clinicDraftKey })
      queryClient.setQueryData(clinicDraftKey, saved)
    },
    // The server knows something this page does not, such as that UPI was just switched off.
    onError: () => queryClient.invalidateQueries({ queryKey: clinicDraftKey }),
  })
}
