import type { AdminClinic } from "@shared/admin-clinics"
import { cn } from "cn"
import { Link } from "react-router-dom"

import type { AdminClinicListProps } from "@/components/app/AdminClinicList"
import { appButtonSizes } from "@/components/app/AppButton"
import { ClinicStatusChip } from "@/components/app/ClinicStatusChip"
import { specializations } from "@/components/app/specializations"
import { buttonVariants } from "@/components/ui/button"
import { toAdminClinicPage } from "@/lib/admin"
import {
  formatDoctors,
  formatPlace,
  formatStatusDate,
} from "@/lib/clinic-details"
import { getDaysWaiting } from "@/lib/clinic-filter"
import { useLanguageStore } from "@/stores/language-store"

/** The widths come from the design, where they do not include the padding (box-content). */
const columns = [
  { name: "clinic", width: "w-[26%]" },
  { name: "doctor", width: "w-[22%]" },
  { name: "status", width: "w-[16%]" },
  { name: "details", width: "w-[22%]" },
  { name: "action", width: "w-[14%]" },
] as const

const cellClass =
  "border-t px-3 py-2.5 text-base/6 wrap-anywhere first:pl-5 last:pr-5"

/** A2's clinics as a table, for wide screens. */
export function AdminClinicTable({
  clinics,
  serverDate,
  text,
}: AdminClinicListProps) {
  const language = useLanguageStore((state) => state.language)

  return (
    <div className="overflow-clip rounded-xl border bg-card text-card-foreground">
      <table className="w-full table-fixed border-separate border-spacing-0 text-left">
        <thead>
          <tr>
            {columns.map(({ name, width }) => (
              <th
                key={name}
                scope="col"
                className={cn(
                  "box-content p-3 type-caption font-semibold text-muted-foreground first:pl-5 last:pr-5",
                  width
                )}
              >
                {text.columns[name]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {clinics.map((clinic) => {
            const specialization = clinic.doctors[0]?.specialization
            const days = getDaysToShow(clinic, serverDate)
            return (
              <tr key={clinic.id}>
                <th scope="row" className={cellClass}>
                  <span className="block type-label">{clinic.name}</span>
                  <span className="block type-caption text-muted-foreground">
                    {formatPlace(clinic)}
                  </span>
                </th>
                <td className={cellClass}>
                  {formatDoctors(clinic, text)}
                  {specialization && (
                    <span className="block type-caption text-muted-foreground">
                      {specializations[specialization].name[language]}
                    </span>
                  )}
                </td>
                <td className={cellClass}>
                  <ClinicStatusChip
                    status={clinic.status}
                    label={text.statuses[clinic.status]}
                  />
                </td>
                <td className={cellClass}>
                  {formatStatusDate(clinic, serverDate, text, language)}
                  {days > 0 && (
                    <span className="block type-caption text-warning">
                      {text.waiting(days)}
                    </span>
                  )}
                </td>
                <td className={cellClass}>
                  <OpenLink clinic={clinic} text={text} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function OpenLink({
  clinic: { id, name, status },
  text,
}: Pick<AdminClinicListProps, "text"> & { clinic: AdminClinic }) {
  const isToCheck = status === "TO_CHECK"
  const label = isToCheck ? text.review : text.open

  return (
    <Link
      to={toAdminClinicPage(id)}
      aria-label={`${label} ${name}`}
      className={cn(
        buttonVariants({ variant: isToCheck ? "default" : "outline" }),
        appButtonSizes.default,
        "h-(--control-desk)",
        // In the design only "Open" has a border. Ours always has one, so "Review" gets 1px less.
        isToCheck ? "px-[13px]" : "border-input bg-card px-3.5"
      )}
    >
      {label}
    </Link>
  )
}

/** Only for a clinic that waits, and not on its first day. */
function getDaysToShow({ status, since }: AdminClinic, serverDate: string) {
  return status === "TO_CHECK" && since ? getDaysWaiting(since, serverDate) : 0
}
