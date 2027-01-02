import type {
  Booking,
  BookingListResponse,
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
import { apiGet, apiPost, apiPostForm, apiPut } from "@/lib/api-client"
import { isPaymentOpen } from "@/lib/payment-status"

export const bookingKey = (bookingId: string) => ["booking", bookingId]
const upcomingBookingsKey = ["bookings", "upcoming"]
const MINUTE_MS = 60_000
/** How often to ask if the clinic has checked a payment. */
const PAYMENT_CHECK_MS = 30_000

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

/**
 * Loads again by itself while the clinic checks a payment (P8), and every minute on the day of
 * the visit, so the advice on P9 stays right.
 */
export function useBooking(bookingId: string) {
  return useQuery({
    queryKey: bookingKey(bookingId),
    queryFn: ({ signal }) =>
      apiGet<Booking>(`/bookings/${encodeURIComponent(bookingId)}`, { signal }),
    refetchInterval: ({ state: { data } }) => {
      if (data && isPaymentOpen(data)) return PAYMENT_CHECK_MS
      // Also when completed: the doctor can take that back.
      return (data?.status === "CONFIRMED" || data?.status === "COMPLETED") &&
        data.session.date === data.serverDate
        ? MINUTE_MS
        : false
    },
  })
}

/** Confirmed bookings and open payments from today on, the next visit first. */
export function useUpcomingBookings() {
  return useQuery({
    queryKey: upcomingBookingsKey,
    queryFn: ({ signal }) =>
      apiGet<BookingListResponse>("/bookings?tab=upcoming", { signal }),
    // Home waits for this answer, so after a failure it shows the search at once.
    retry: false,
    // A booking can expire or be confirmed at any moment, so never trust an older answer.
    refetchOnMount: "always",
    refetchInterval: ({ state: { data } }) =>
      data?.payments.some(isPaymentOpen) ? PAYMENT_CHECK_MS : false,
  })
}

/** Saves who is coming. Also confirms the booking when the clinic takes the fee at the desk. */
export function useSavePatient({ id, doctor }: Booking) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: SavePatientRequest) =>
      apiPut<Booking>(`/bookings/${id}/patient`, request),
    networkMode: "always",
    onSuccess: async (booking) => {
      await saveBooking(queryClient, booking)
      // Loads again when P5 opens the next time. Now it would disturb leaving the page.
      void queryClient.invalidateQueries({
        queryKey: familyKey,
        refetchType: "none",
      })
      void queryClient.invalidateQueries({ queryKey: upcomingBookingsKey })
      void queryClient.invalidateQueries({
        queryKey: ["doctor", doctor.id, "availability"],
      })
    },
    // Only the answer may be lost: then the patient is saved after all.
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

/** What the patient sends after paying by UPI. The UTR has only digits. */
export type PaymentProof = { utr: string; screenshot: File }

/** Sends the proof to the clinic. The answer says if a seat is kept until they reply. */
export function useSendPaymentProof({ id, doctor }: Booking) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ utr, screenshot }: PaymentProof) => {
      const form = new FormData()
      form.set("utr", utr)
      form.set("screenshot", screenshot)
      return apiPostForm<Booking>(`/bookings/${id}/payment-proof`, form)
    },
    networkMode: "always",
    onSuccess: async (booking) => {
      await saveBooking(queryClient, booking)
      void queryClient.invalidateQueries({ queryKey: upcomingBookingsKey })
      void queryClient.invalidateQueries({
        queryKey: ["doctor", doctor.id, "availability"],
      })
    },
    // Only the answer may be lost: then the proof is sent after all.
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
