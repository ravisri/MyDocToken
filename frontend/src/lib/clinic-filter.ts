import type { AdminClinic, AdminClinicStatus } from "@shared/admin-clinics"

import { specializations } from "@/components/app/specializations"
import { getIndiaDate } from "@/lib/format-session"

const DAY_MS = 24 * 60 * 60 * 1000

/** The pills of A2, as they are in the URL. "all" is left out there. */
export const clinicFilters = [
  "all",
  "check",
  "verified",
  "draft",
  "blocked",
] as const
export type ClinicFilterName = (typeof clinicFilters)[number]

const statusOf: Record<Exclude<ClinicFilterName, "all">, AdminClinicStatus> = {
  check: "TO_CHECK",
  verified: "VERIFIED",
  draft: "DRAFT",
  blocked: "BLOCKED",
}

/** Reads the filter from the URL. Anything unknown shows all clinics. */
export function toClinicFilter(value: string | null): ClinicFilterName {
  return clinicFilters.find((filter) => filter === value) ?? "all"
}

/** The clinics of one filter in which every word of the search is found. */
export function filterClinics(
  clinics: AdminClinic[],
  filter: ClinicFilterName,
  search = ""
): AdminClinic[] {
  const words = simplify(search).split(/\s+/).filter(Boolean)
  return clinics.filter((clinic) => {
    if (filter !== "all" && clinic.status !== statusOf[filter]) return false
    const content = getSearchText(clinic)
    return words.every((word) => content.includes(word))
  })
}

/** Full days on the calendar in India since the clinic was sent. */
export function getDaysWaiting(since: string, serverDate: string) {
  const sentDate = new Date(getIndiaDate(since))
  const days = (new Date(serverDate).getTime() - sentDate.getTime()) / DAY_MS
  return Math.max(0, days)
}

/** Clinic, place, and the doctors with their specialization in both languages. */
function getSearchText({ name, area, city, doctors }: AdminClinic) {
  const doctorWords = doctors.flatMap(
    ({ name: doctorName, specialization }) => [
      doctorName,
      ...(specialization
        ? Object.values(specializations[specialization].name)
        : []),
    ]
  )
  return simplify([name, area, city, ...doctorWords].join(" "))
}

/** So that "childrens" and "children's" both find "Children’s". */
function simplify(words: string) {
  return words.toLowerCase().replace(/['’]/g, "")
}
