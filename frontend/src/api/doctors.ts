import type { AreaListResponse, DoctorListResponse } from "@shared/doctors"
import {
  keepPreviousData,
  queryOptions,
  useQueries,
  useQuery,
} from "@tanstack/react-query"

import { apiGet } from "@/lib/api-client"
import type { DoctorFilters } from "@/lib/doctor-list-path"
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

export const DOCTORS_PER_PAGE = 20

function doctorPageOptions(filters: DoctorFilters, page: number) {
  const params = {
    area: filters.area ?? undefined,
    lat: filters.coordinates?.lat,
    lng: filters.coordinates?.lng,
    spec: filters.spec ?? undefined,
    today: filters.onlyToday ? 1 : undefined,
    sort: filters.sort,
    page,
    limit: DOCTORS_PER_PAGE,
  }

  return queryOptions({
    queryKey: ["doctors", params],
    queryFn: ({ signal }) =>
      apiGet<DoctorListResponse>("/doctors", { params, signal }),
  })
}

/** The P2 list: pages 1 to filters.page. Each page is cached, so Back shows them all at once. */
export function useDoctorList(filters: DoctorFilters) {
  const firstPage = useQuery({
    ...doctorPageOptions(filters, 1),
    // Keeps the specialization counts on screen while another filter loads.
    placeholderData: keepPreviousData,
  })
  const morePages = useQueries({
    queries: Array.from({ length: filters.page - 1 }, (_, index) =>
      doctorPageOptions(filters, index + 2)
    ),
  })

  return { firstPage, morePages }
}
