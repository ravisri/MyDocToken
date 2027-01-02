import type { AdminClinic } from "@shared/admin-clinics"

import {
  formatClock,
  formatVisitDate,
  getIndiaDate,
} from "@/lib/format-session"
import type { AdminClinicsText } from "@/pages/admin-clinics-text"
import type { Language } from "@/stores/language-store"

/** "Hanamkonda, Warangal", or one name when the area and the city are the same. */
export function formatPlace({ area, city }: AdminClinic) {
  return area.toLowerCase() === city.toLowerCase() ? city : `${area}, ${city}`
}

/** "Dr. Padma Devi and 1 more". Empty for a clinic without doctors. */
export function formatDoctors(
  { doctors }: AdminClinic,
  text: AdminClinicsText
) {
  const [first, ...others] = doctors
  if (!first) return ""
  return others.length > 0
    ? text.andMore(first.name, others.length)
    : first.name
}

/** "Sent today, 7:02 pm", "Sent 29 Dec", "Since 12 Nov", "Sent back 28 Dec" or "Blocked 2 Jan". */
export function formatStatusDate(
  { status, since }: Pick<AdminClinic, "status" | "since">,
  serverDate: string,
  text: AdminClinicsText,
  language: Language
) {
  if (since === null) return status === "DRAFT" ? text.sentBack : ""
  const sinceDate = getIndiaDate(since)
  const date = formatVisitDate(sinceDate, serverDate, language)
  switch (status) {
    case "TO_CHECK":
      return sinceDate === serverDate
        ? text.sentToday(formatClock(since, language))
        : text.sent(date)
    case "VERIFIED":
      return text.verifiedSince(date)
    case "DRAFT":
      return text.sentBackOn(date)
    case "BLOCKED":
      return text.blockedOn(date)
  }
}
