import type { FamilyResponse } from "@shared/family"
import { useQuery } from "@tanstack/react-query"

import { apiGet } from "@/lib/api-client"

export const familyKey = ["family"]

/** The people the user books for. The user comes first. */
export function useFamily() {
  return useQuery({
    queryKey: familyKey,
    queryFn: ({ signal }) => apiGet<FamilyResponse>("/me/family", { signal }),
  })
}
