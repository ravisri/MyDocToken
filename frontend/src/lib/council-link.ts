import type { MedicalCouncil } from "@shared/clinic-profile"

import { COUNCIL_URL_ANDHRA_PRADESH, COUNCIL_URL_TELANGANA } from "@/lib/env"

/** Where a council lists its doctors. Empty when it is not set, or for another state. */
export function getCouncilUrl(council: MedicalCouncil | null): string {
  switch (council) {
    case "TELANGANA":
      return COUNCIL_URL_TELANGANA
    case "ANDHRA_PRADESH":
      return COUNCIL_URL_ANDHRA_PRADESH
    default:
      return ""
  }
}
