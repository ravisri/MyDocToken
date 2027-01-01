import type { AreaListResponse, DoctorListResponse } from "@shared/doctors"
import { useQuery } from "@tanstack/react-query"

import { apiGet } from "@/lib/api-client"
import type { Coordinates } from "@/stores/location-store"

/** Areas that have doctors, most doctors first. They change rarely. */
export function useAreas() {
  return useQuery({
    queryKey: ["areas"],
    queryFn: ({ signal }) => apiGet<AreaListResponse>("/areas", { signal }),
    staleTime: 10 * 60_000,
  })
}

type DoctorsTodayOptions = {
  area: string | null
  coordinates: Coordinates | null
  limit: number
}

/** Doctors with a session today. Waits until there is an area or a location. */
export function useDoctorsToday({
  area,
  coordinates,
  limit,
}: DoctorsTodayOptions) {
  const params = {
    area: area ?? undefined,
    lat: coordinates?.lat,
    lng: coordinates?.lng,
    today: 1,
    limit,
  }

  return useQuery({
    queryKey: ["doctors", params],
    queryFn: ({ signal }) =>
      apiGet<DoctorListResponse>("/doctors", { params, signal }),
    enabled: area !== null || coordinates !== null,
  })
}
