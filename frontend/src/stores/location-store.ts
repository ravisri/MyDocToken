import { create } from "zustand"
import { persist } from "zustand/middleware"

export type Coordinates = { lat: number; lng: number }

type LocationState = {
  /** What the patient typed or picked, such as "Hanamkonda". */
  area: string | null
  coordinates: Coordinates | null
  setArea: (area: string) => void
  setCoordinates: (coordinates: Coordinates) => void
}

/** Where to look for doctors: an area or the patient's location, never both. */
export const useLocationStore = create<LocationState>()(
  persist(
    (set) => ({
      area: null,
      coordinates: null,
      setArea: (area) => set({ area, coordinates: null }),
      setCoordinates: (coordinates) => set({ area: null, coordinates }),
    }),
    {
      name: "location",
      // The exact location is private and changes, so only the area is saved.
      partialize: ({ area }) => ({ area }),
    }
  )
)
