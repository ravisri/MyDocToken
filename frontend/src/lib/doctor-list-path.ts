import type { Specialization } from "@shared/doctors"

/** Address of the doctor list (P2), with its filters in the URL. */
export function getDoctorListPath(filters: {
  area?: string | null
  spec?: Specialization
}): string {
  const params = new URLSearchParams()
  if (filters.area) params.set("area", filters.area)
  if (filters.spec) params.set("spec", filters.spec)
  const query = params.toString()
  return query ? `/doctors?${query}` : "/doctors"
}
