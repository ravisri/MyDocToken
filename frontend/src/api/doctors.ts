import type {
  AreaListResponse,
  DoctorAvailabilityResponse,
  DoctorFeedbackResponse,
  DoctorListResponse,
  DoctorProfile,
} from "@shared/doctors"
import {
  keepPreviousData,
  queryOptions,
  useInfiniteQuery,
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

/** One doctor's profile. Seats and reviews have their own requests below. */
export function useDoctor(doctorId: string) {
  return useQuery({
    queryKey: ["doctor", doctorId],
    queryFn: ({ signal }) =>
      apiGet<DoctorProfile>(getDoctorPath(doctorId), { signal }),
  })
}

/** Seats for today and the next 7 days. Updates every minute while the page is open. */
export function useDoctorAvailability(doctorId: string) {
  return useQuery({
    queryKey: ["doctor", doctorId, "availability"],
    queryFn: ({ signal }) =>
      apiGet<DoctorAvailabilityResponse>(
        `${getDoctorPath(doctorId)}/availability`,
        { signal }
      ),
    refetchInterval: 60_000,
  })
}

const REVIEWS_PER_PAGE = 10

/** Reviews, newest first. fetchNextPage() adds the next ten. */
export function useDoctorFeedback(doctorId: string) {
  return useInfiniteQuery({
    queryKey: ["doctor", doctorId, "feedback"],
    queryFn: ({ pageParam, signal }) =>
      apiGet<DoctorFeedbackResponse>(`${getDoctorPath(doctorId)}/feedback`, {
        params: { page: pageParam, limit: REVIEWS_PER_PAGE },
        signal,
      }),
    initialPageParam: 1,
    getNextPageParam: ({ total }, _pages, page) =>
      page * REVIEWS_PER_PAGE < total ? page + 1 : undefined,
  })
}

/** The ID comes from the address bar, so it can hold any characters. */
function getDoctorPath(doctorId: string) {
  return `/doctors/${encodeURIComponent(doctorId)}`
}

/** Further away, it is probably another area. */
const SAME_AREA_KM = 2

/**
 * Area and town of the closest clinic we know, for a new clinic beside it. null when there is none
 * nearby, or it cannot be found: the owner types them then.
 */
export async function findAreaNear({
  latitude,
  longitude,
}: {
  latitude: number
  longitude: number
}): Promise<DoctorListResponse["nearestArea"]> {
  try {
    const { doctors, nearestArea } = await apiGet<DoctorListResponse>(
      "/doctors",
      { params: { lat: latitude, lng: longitude, sort: "nearest", limit: 1 } }
    )
    const distance = doctors[0]?.distanceKm ?? null
    return distance !== null && distance <= SAME_AREA_KM ? nearestArea : null
  } catch {
    return null
  }
}
