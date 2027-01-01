import type {
  Booking,
  CreateBookingRequest,
  SavePatientRequest,
} from "@shared/bookings"
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query"

import { familyKey } from "@/api/family"
import { apiGet, apiPost, apiPut } from "@/lib/api-client"

const bookingKey = (bookingId: string) => ["booking", bookingId]

/** Holds a seat for 10 minutes. */
export function useCreateBooking(doctorId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: CreateBookingRequest) =>
      apiPost<Booking>("/bookings", request),
    // Offline, fail at once with a message instead of waiting without one.
    networkMode: "always",
    onSuccess: (booking) => {
      queryClient.setQueryData(bookingKey(booking.id), booking)
    },
    // Also after an error: someone else may have taken the last seat.
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: ["doctor", doctorId, "availability"],
      })
      void queryClient.invalidateQueries({ queryKey: ["doctors"] })
    },
  })
}

export function useBooking(bookingId: string) {
  return useQuery({
    queryKey: bookingKey(bookingId),
    queryFn: ({ signal }) =>
      apiGet<Booking>(`/bookings/${encodeURIComponent(bookingId)}`, { signal }),
  })
}

/** Saves who is coming and confirms the booking. */
export function useSavePatient({ id, doctor }: Booking) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: SavePatientRequest) =>
      apiPut<Booking>(`/bookings/${id}/patient`, request),
    networkMode: "always",
    onSuccess: async (booking) => {
      await saveBooking(queryClient, booking)
      void queryClient.invalidateQueries({ queryKey: familyKey })
      void queryClient.invalidateQueries({
        queryKey: ["doctor", doctor.id, "availability"],
      })
    },
    // Only the answer may be lost: then the booking is confirmed after all.
    onError: () =>
      void queryClient.invalidateQueries({ queryKey: bookingKey(id) }),
  })
}

/** "I need more time": the 10 minutes start again. Works once per hold. */
export function useExtendHold({ id }: Booking) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => apiPost<Booking>(`/bookings/${id}/extend`),
    networkMode: "always",
    onSuccess: (booking) => saveBooking(queryClient, booking),
    onError: () =>
      void queryClient.invalidateQueries({ queryKey: bookingKey(id) }),
  })
}

async function saveBooking(queryClient: QueryClient, booking: Booking) {
  const queryKey = bookingKey(booking.id)
  // Stop an older answer from arriving late and replacing this one.
  await queryClient.cancelQueries({ queryKey })
  queryClient.setQueryData(queryKey, booking)
}
