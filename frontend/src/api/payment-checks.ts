import type { PaymentRejection } from "@shared/bookings"
import type {
  PaymentCheck,
  PaymentCheckListResponse,
  RejectPaymentRequest,
} from "@shared/payment-checks"
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query"

import { apiGet, apiPost, toApiUrl } from "@/lib/api-client"

/** How often to look for new payments. */
const REFRESH_MS = 30_000

const checksKey = (clinicId: string) => ["clinic", clinicId, "payment-checks"]
const toPath = (clinicId: string) => `/clinics/${clinicId}/payment-proofs`

/** The payments that wait for an answer, the oldest first. */
export function usePaymentChecks(clinicId: string) {
  return useQuery({
    queryKey: checksKey(clinicId),
    queryFn: ({ signal }) =>
      apiGet<PaymentCheckListResponse>(toPath(clinicId), {
        params: { status: "pending" },
        signal,
      }),
    refetchInterval: REFRESH_MS,
    refetchOnMount: "always",
  })
}

/** For <img> and links: the browser sends the sign-in cookie with them too. */
export function getScreenshotUrl(clinicId: string, { id }: PaymentCheck) {
  return toApiUrl(`${toPath(clinicId)}/${id}/screenshot`)
}

/** Without a reason, the payment is approved. */
export type Review = { check: PaymentCheck; rejection: PaymentRejection | null }

export function useReviewPayment(clinicId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ check, rejection }: Review) => {
      const path = `${toPath(clinicId)}/${check.id}`
      if (rejection === null) return apiPost<void>(`${path}/approve`)
      const request: RejectPaymentRequest = { reason: rejection }
      return apiPost<void>(`${path}/reject`, request)
    },
    // Offline, fail at once with a message instead of waiting without one.
    networkMode: "always",
    onSuccess: (_, { check }) =>
      changeChecks(queryClient, clinicId, (checks) =>
        checks.filter(({ id }) => id !== check.id)
      ),
    // Also after an error: a colleague may have been faster, or only the answer was lost.
    onSettled: () =>
      void queryClient.invalidateQueries({ queryKey: checksKey(clinicId) }),
  })
}

/** Takes back a decision. Works for a few seconds only. */
export function useUndoReview(clinicId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (check: PaymentCheck) =>
      apiPost<void>(`${toPath(clinicId)}/${check.id}/undo`),
    networkMode: "always",
    onSuccess: (_, check) =>
      changeChecks(queryClient, clinicId, (checks) =>
        [...checks.filter(({ id }) => id !== check.id), check].sort((a, b) =>
          a.sentAt.localeCompare(b.sentAt)
        )
      ),
    onSettled: () =>
      void queryClient.invalidateQueries({ queryKey: checksKey(clinicId) }),
  })
}

/** Shows the result at once. The list then loads again. */
async function changeChecks(
  queryClient: QueryClient,
  clinicId: string,
  change: (checks: PaymentCheck[]) => PaymentCheck[]
) {
  const queryKey = checksKey(clinicId)
  // Stop an older answer from arriving late and replacing this one.
  await queryClient.cancelQueries({ queryKey })
  queryClient.setQueryData<PaymentCheckListResponse>(
    queryKey,
    (list) => list && { ...list, checks: change(list.checks) }
  )
}
