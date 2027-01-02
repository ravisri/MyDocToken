import type { AdminClinicListResponse } from "@shared/admin-clinics"
import { useQuery } from "@tanstack/react-query"

import { apiGet } from "@/lib/api-client"

/** How often to look for clinics that were just sent. */
const REFRESH_MS = 30_000

/** Every clinic our admin may see, those to check first. */
export function useAdminClinics() {
  return useQuery({
    queryKey: ["admin", "clinics"],
    queryFn: ({ signal }) =>
      apiGet<AdminClinicListResponse>("/admin/clinics", { signal }),
    refetchInterval: REFRESH_MS,
    refetchOnMount: "always",
  })
}
