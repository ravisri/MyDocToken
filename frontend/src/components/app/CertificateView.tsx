import { useState } from "react"
import type { ClinicReviewResponse } from "@shared/clinic-review"
import { ExternalLink, FileText, Maximize2 } from "lucide-react"

import { AppButton } from "@/components/app/AppButton"
import type { ClinicReviewText } from "@/pages/clinic-review-text"

type CertificateViewProps = {
  certificate: NonNullable<ClinicReviewResponse["certificate"]>
  url: string
  text: ClinicReviewText
}

/** The doctor's certificate: a picture, or a card for a PDF. Give it a new "key" for each file. */
export function CertificateView({
  certificate: { name, isPdf },
  url,
  text,
}: CertificateViewProps) {
  const [hasFailed, setHasFailed] = useState(false)
  const OpenIcon = isPdf ? ExternalLink : Maximize2

  return (
    <figure className="min-w-0 rounded-lg bg-muted p-3">
      {isPdf ? (
        <div className="flex h-40 items-center justify-center rounded-md bg-card text-primary">
          <FileText className="size-12" aria-hidden />
        </div>
      ) : hasFailed ? (
        <div className="flex h-40 flex-col items-center justify-center gap-3 text-center">
          <p role="status" className="type-body">
            {text.pictureFailed}
          </p>
          {/* Shows the picture again, and the browser then loads it again. */}
          <AppButton variant="secondary" onClick={() => setHasFailed(false)}>
            {text.tryAgain}
          </AppButton>
        </div>
      ) : (
        <img
          src={url}
          alt={text.certificateAlt}
          onError={() => setHasFailed(true)}
          className="h-40 w-full rounded-md object-contain lg:h-55"
        />
      )}
      <figcaption className="mt-1 flex flex-wrap items-center justify-between gap-x-3">
        <span className="min-w-0 type-caption wrap-anywhere">{name}</span>
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-(--control) items-center gap-1 type-label text-primary hover:text-foreground"
        >
          <OpenIcon className="size-5 shrink-0" aria-hidden />
          {isPdf ? text.openFile : text.openLarge}
          <span className="sr-only">({text.newTab})</span>
        </a>
      </figcaption>
    </figure>
  )
}
