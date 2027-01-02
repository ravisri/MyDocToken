import type { AdminClinicListResponse } from "@shared/admin-clinics"
import type {
  BlockClinicRequest,
  BlockReason,
  ClinicReviewResponse,
  SendBackClinicRequest,
  SentBackReason,
  VerifyClinicRequest,
} from "@shared/clinic-review"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { ApiError, apiGet, apiPost, toApiUrl } from "@/lib/api-client"

/** How often to look for clinics that were just sent. */
const REFRESH_MS = 30_000

/** The list, and with an ID behind it one clinic. */
const clinicsKey = ["admin", "clinics"]
const toPath = (clinicId: string) =>
  `/admin/clinics/${encodeURIComponent(clinicId)}`

/** Every clinic our admin may see, those to check first. */
export function useAdminClinics() {
  return useQuery({
    queryKey: clinicsKey,
    queryFn: ({ signal }) =>
      apiGet<AdminClinicListResponse>("/admin/clinics", { signal }),
    refetchInterval: REFRESH_MS,
    refetchOnMount: "always",
  })
}

/** A3. null when it does not exist, or its owner took it back to change it. */
export function useAdminClinic(clinicId: string) {
  return useQuery({
    queryKey: [...clinicsKey, clinicId],
    queryFn: async ({ signal }) => {
      try {
        return await apiGet<ClinicReviewResponse>(toPath(clinicId), { signal })
      } catch (error) {
        const isUnknown =
          error instanceof ApiError &&
          (error.code === "NOT_FOUND" || error.code === "VALIDATION")
        if (isUnknown) return null
        throw error
      }
    },
    // The owner can change it while our admin looks at it.
    refetchInterval: REFRESH_MS,
    refetchOnMount: "always",
  })
}

/**
 * For <img> and links: the browser sends the sign-in cookie with them too. The version makes the
 * browser load a new certificate, and the server ignores it.
 */
export function getCertificateUrl(clinicId: string, version: string) {
  return toApiUrl(
    `${toPath(clinicId)}/certificate?v=${encodeURIComponent(version)}`
  )
}

export type ClinicDecision =
  | { kind: "verify" }
  | { kind: "sendBack"; reason: SentBackReason }
  | { kind: "block"; reason: BlockReason }

type DecideRequest = {
  decision: ClinicDecision
  /** The version that the admin saw. */
  sentAt: string
}

export function useDecideClinic(clinicId: string) {
  return useClinicChange(({ decision, sentAt }: DecideRequest) => {
    const path = toPath(clinicId)
    switch (decision.kind) {
      case "verify": {
        const request: VerifyClinicRequest = { sentAt }
        return apiPost<void>(`${path}/verify`, request)
      }
      case "sendBack": {
        const { reason } = decision
        const request: SendBackClinicRequest = { sentAt, reason }
        return apiPost<void>(`${path}/send-back`, request)
      }
      case "block": {
        const { reason } = decision
        const request: BlockClinicRequest = { sentAt, reason }
        return apiPost<void>(`${path}/block`, request)
      }
    }
  })
}

/** Takes back a decision. Works for a few seconds only. */
export function useUndoDecision(clinicId: string) {
  return useClinicChange<void>(() => apiPost<void>(`${toPath(clinicId)}/undo`))
}

/** A blocked clinic waits for a check again. */
export function useCheckAgain(clinicId: string) {
  return useClinicChange<void>(() =>
    apiPost<void>(`${toPath(clinicId)}/check-again`)
  )
}

function useClinicChange<Request>(
  sendChange: (request: Request) => Promise<void>
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: sendChange,
    // Offline, fail at once with a message instead of waiting without one.
    networkMode: "always",
    // Waits for the new state, so that the page never shows the old one again. Also after an
    // error: the owner or another admin may have been faster, or only the answer was lost.
    onSettled: () => queryClient.invalidateQueries({ queryKey: clinicsKey }),
  })
}
