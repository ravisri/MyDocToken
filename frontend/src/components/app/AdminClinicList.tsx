import type { AdminClinic } from "@shared/admin-clinics"
import { ChevronRight } from "lucide-react"
import { Link } from "react-router-dom"

import { ClinicStatusChip } from "@/components/app/ClinicStatusChip"
import { toAdminClinicPage } from "@/lib/admin"
import {
  formatDoctors,
  formatPlace,
  formatStatusDate,
} from "@/lib/clinic-details"
import type { AdminClinicsText } from "@/pages/admin-clinics-text"
import { useLanguageStore } from "@/stores/language-store"

export type AdminClinicListProps = {
  clinics: AdminClinic[]
  serverDate: string
  text: AdminClinicsText
}

/** A2's clinics as cards, where the table does not fit. */
export function AdminClinicList({
  clinics,
  serverDate,
  text,
}: AdminClinicListProps) {
  const language = useLanguageStore((state) => state.language)

  return (
    <ul className="grid gap-2 lg:grid-cols-2 lg:gap-3">
      {clinics.map((clinic) => (
        <li key={clinic.id} className="min-w-0">
          <Link
            to={toAdminClinicPage(clinic.id)}
            className="flex h-full items-center gap-3 rounded-lg border bg-card p-4 text-card-foreground hover:border-primary"
          >
            <span className="min-w-0 flex-1">
              <span className="block type-label wrap-anywhere">
                {clinic.name}
              </span>
              <span className="block type-caption wrap-anywhere text-muted-foreground">
                {[formatDoctors(clinic, text), formatPlace(clinic)]
                  .filter(Boolean)
                  .join(", ")}
              </span>
              <span className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                <ClinicStatusChip
                  status={clinic.status}
                  label={text.statuses[clinic.status]}
                />
                <span className="type-caption">
                  {formatStatusDate(clinic, serverDate, text, language)}
                </span>
              </span>
            </span>
            <ChevronRight
              className="size-6 shrink-0 text-primary"
              aria-hidden
            />
          </Link>
        </li>
      ))}
    </ul>
  )
}
