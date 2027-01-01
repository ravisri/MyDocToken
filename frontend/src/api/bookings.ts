import type { Booking, CreateBookingRequest } from "@shared/bookings"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { apiGet, apiPost } from "@/lib/api-client"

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
