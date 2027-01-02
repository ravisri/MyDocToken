import type {
  ClinicBooking,
  EditPatientRequest,
  MovedBooking,
  PaymentMethod,
  UndoBookingRequest,
} from "@shared/clinic-bookings"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { queueKey } from "@/api/queue"
import { sessionsKey } from "@/api/walk-ins"
import { apiGet, apiPost, apiPut } from "@/lib/api-client"

/** How often to look for changes by colleagues and the doctor. */
const REFRESH_MS = 15_000

const bookingKey = (clinicId: string, bookingId: string) => [
  "clinic",
  clinicId,
  "booking",
  bookingId,
]

const toPath = (clinicId: string, bookingId: string) =>
  `/clinics/${clinicId}/bookings/${bookingId}`

/** One booking, as the reception sees it. */
export function useClinicBooking(clinicId: string, bookingId: string) {
  return useQuery({
    queryKey: bookingKey(clinicId, bookingId),
    queryFn: ({ signal }) =>
      apiGet<ClinicBooking>(toPath(clinicId, bookingId), { signal }),
    refetchInterval: REFRESH_MS,
    refetchOnMount: "always",
  })
}

export type BookingChange =
  | { type: "pay"; paidWith: PaymentMethod }
  | { type: "edit"; patient: EditPatientRequest }
  | { type: "cancel" }
  /** To another session of the same doctor. */
  | { type: "move"; sessionId: string }
  /** Takes back a payment or a cancellation. It works for a few seconds only. */
  | { type: "undo"; change: UndoBookingRequest["change"] }

/** Stays pending until the new booking is here. Only a move has an answer. */
export function useChangeBooking(clinicId: string, bookingId: string) {
  const queryClient = useQueryClient()
  const path = toPath(clinicId, bookingId)

  function refresh() {
    void queryClient.invalidateQueries({ queryKey: queueKey(clinicId) })
    void queryClient.invalidateQueries({ queryKey: sessionsKey(clinicId) })
    // Seats per day, for moving a booking.
    void queryClient.invalidateQueries({ queryKey: ["doctor"] })
    return queryClient.invalidateQueries({
      queryKey: bookingKey(clinicId, bookingId),
    })
  }

  return useMutation({
    mutationFn: (change: BookingChange): Promise<MovedBooking | void> => {
      switch (change.type) {
        case "pay":
          return apiPost<void>(`${path}/mark-paid`, {
            paidWith: change.paidWith,
          })
        case "edit":
          return apiPut<void>(`${path}/patient`, change.patient)
        case "cancel":
          return apiPost<void>(`${path}/cancel`)
        case "move":
          return apiPost<MovedBooking>(`${path}/move`, {
            sessionId: change.sessionId,
          })
        case "undo":
          return apiPost<void>(`${path}/undo`, { change: change.change })
      }
    },
    // Offline, fail at once with a message instead of waiting without one.
    networkMode: "always",
    onSuccess: refresh,
    // A colleague may have been faster, or only the answer was lost.
    onError: () => void refresh(),
  })
}
