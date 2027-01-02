import { useEffect, useState } from "react"
import type { ClinicDraftResponse } from "@shared/clinic-draft"
import { useQueryClient } from "@tanstack/react-query"
import { ChevronRight, ListOrdered } from "lucide-react"
import { Link } from "react-router-dom"

import { currentUserKey, useCurrentUser } from "@/api/auth"
import { CopyButton } from "@/components/app/CopyButton"
import { FieldErrorText } from "@/components/app/FieldErrorText"
import { RECEPTION_PATH } from "@/lib/staff-clinic"
import type { ClinicStatusText } from "@/pages/clinic-status-text"

type ClinicLiveProps = {
  verified: NonNullable<ClinicDraftResponse["verified"]>
  text: ClinicStatusText
}

/** O3's cards once the clinic is verified: the link for patients, and the way to the queue. */
export function ClinicLive({ verified, text }: ClinicLiveProps) {
  const queryClient = useQueryClient()
  const { data: user } = useCurrentUser()
  const [hasCopyFailed, setHasCopyFailed] = useState(false)
  const isMember =
    user?.clinics.some(({ id }) => id === verified.clinicId) ?? false
  const url = `${window.location.origin}/doctors/${verified.doctorId}`

  // The app still knows this person from before the clinic existed. Load their role now, or the
  // queue would not open.
  useEffect(() => {
    if (!isMember) {
      void queryClient.invalidateQueries({ queryKey: currentUserKey })
    }
  }, [isMember, queryClient])

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <section className={cardClass}>
        <h2 className="type-heading">{text.tellPatients}</h2>
        <p className="type-body">{text.shareLink}</p>
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-accent py-2 pr-2 pl-4 text-accent-foreground">
          <p className="min-w-0 flex-[1_1_12.5rem] type-label wrap-anywhere">
            {url.replace(/^https?:\/\//, "")}
          </p>
          <CopyButton
            value={url}
            label={text.copy}
            copiedLabel={text.copied}
            onCopy={(worked) => setHasCopyFailed(!worked)}
            className="flex-[1_0_7.25rem] border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80"
          />
        </div>
        <div role="alert" className="empty:hidden">
          {hasCopyFailed && (
            <FieldErrorText className="mt-0">{text.copyFailed}</FieldErrorText>
          )}
        </div>
      </section>
      <section className={cardClass}>
        <h2 className="type-heading">{text.startDay}</h2>
        {isMember && (
          <Link
            to={RECEPTION_PATH}
            className="flex min-h-16 items-center gap-3 rounded-lg px-1 py-2 hover:bg-accent"
          >
            <ListOrdered className="size-5 shrink-0 text-primary" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block type-label">{text.openQueue}</span>
              <span className="block type-caption text-muted-foreground">
                {text.openQueueDetail}
              </span>
            </span>
            <ChevronRight className="size-5 shrink-0" aria-hidden />
          </Link>
        )}
      </section>
    </div>
  )
}

const cardClass =
  "flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground md:p-6"
