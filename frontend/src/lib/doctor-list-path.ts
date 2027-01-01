import type { DoctorSort, Specialization } from "@shared/doctors"

import { specializationIds } from "@/components/app/specializations"
import type { Coordinates } from "@/stores/location-store"

/** Everything P2 keeps in its URL. Area and coordinates are never both set. */
export type DoctorFilters = {
  area: string | null
  coordinates: Coordinates | null
  spec: Specialization | null
  onlyToday: boolean
  sort: DoctorSort
  /** How many pages are on screen. "Show more" adds one. */
  page: number
}

/** Stops a made-up address such as ?page=9999 from sending thousands of requests. */
export const MAX_PAGES = 25

/** Address of the doctor list (P2), with its filters in the URL. Default values are left out. */
export function getDoctorListPath({
  area,
  coordinates,
  spec,
  onlyToday,
  sort,
  page,
}: Partial<DoctorFilters>): string {
  const params = new URLSearchParams()
  if (area) {
    params.set("area", area)
  } else if (coordinates) {
    params.set("lat", String(coordinates.lat))
    params.set("lng", String(coordinates.lng))
  }
  if (spec) params.set("spec", spec)
  if (onlyToday) params.set("today", "1")
  if (sort && sort !== "nearest") params.set("sort", sort)
  if (page && page > 1) params.set("page", String(page))
  const query = params.toString()
  return query ? `/doctors?${query}` : "/doctors"
}

/** The opposite of getDoctorListPath. Anyone can edit a URL, so wrong values are ignored. */
export function readDoctorFilters(params: URLSearchParams): DoctorFilters {
  const area = params.get("area")?.trim().slice(0, 100) || null
  const spec = params.get("spec")
  const sort = params.get("sort")
  const page = Number(params.get("page"))

  return {
    area,
    coordinates: area ? null : readCoordinates(params),
    spec: specializationIds.find((id) => id === spec) ?? null,
    onlyToday: params.get("today") === "1",
    sort: sort === "fee" || sort === "tokens" ? sort : "nearest",
    page: Number.isInteger(page) && page > 1 ? Math.min(page, MAX_PAGES) : 1,
  }
}

function readCoordinates(params: URLSearchParams): Coordinates | null {
  const latText = params.get("lat")
  const lngText = params.get("lng")
  // Number("") is 0, a real place in the sea, so check the text first.
  if (!latText?.trim() || !lngText?.trim()) return null

  const lat = Number(latText)
  const lng = Number(lngText)
  const isOnEarth = Math.abs(lat) <= 90 && Math.abs(lng) <= 180
  return isOnEarth ? { lat, lng } : null
}
