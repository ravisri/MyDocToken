import type { QueuePatient } from "@shared/queue"

import { formatToken } from "@/lib/format-token"

export const queueFilters = ["all", "notArrived", "waiting", "skipped"] as const
export type QueueFilterName = (typeof queueFilters)[number]

/** The patients of one filter that match the search: a token number, or part of a name. */
export function filterQueue(
  patients: QueuePatient[],
  filter: QueueFilterName,
  search: string
): QueuePatient[] {
  const words = search.trim().toLowerCase()
  return patients.filter(
    (patient) =>
      isInFilter(patient, filter) &&
      (words === "" ||
        formatToken(patient.token).toLowerCase() === words ||
        patient.name?.toLowerCase().includes(words))
  )
}

function isInFilter(
  { status, callsBefore }: QueuePatient,
  filter: QueueFilterName
) {
  switch (filter) {
    case "all":
      return true
    case "notArrived":
      return status === "NOT_ARRIVED"
    case "waiting":
      return callsBefore !== null
    case "skipped":
      return status === "SKIPPED"
  }
}
