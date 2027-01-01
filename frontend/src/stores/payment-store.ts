import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

type PaymentState = {
  /** The booking whose UPI app was opened last. */
  openedBookingId: string | null
  setOpenedBookingId: (bookingId: string) => void
}

/**
 * Phones may reload our page when the patient comes back from the UPI app. Without this,
 * "Open UPI app" would look like the next step again. Lasts as long as the browser tab.
 */
export const usePaymentStore = create<PaymentState>()(
  persist(
    (set) => ({
      openedBookingId: null,
      setOpenedBookingId: (openedBookingId) => set({ openedBookingId }),
    }),
    { name: "payment", storage: createJSONStorage(() => sessionStorage) }
  )
)
