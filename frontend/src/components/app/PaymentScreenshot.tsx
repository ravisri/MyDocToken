import { useState } from "react"
import { cn } from "cn"
import { ZoomIn } from "lucide-react"

import { AppButton, appButtonSizes } from "@/components/app/AppButton"
import { buttonVariants } from "@/components/ui/button"
import type { PaymentChecksText } from "@/pages/payment-checks-text"

type PaymentScreenshotProps = {
  url: string
  text: PaymentChecksText
  className?: string
}

/** The picture a patient sent. Give it a new "key" for each payment. */
export function PaymentScreenshot({
  url,
  text,
  className,
}: PaymentScreenshotProps) {
  const [hasFailed, setHasFailed] = useState(false)

  return (
    <figure
      className={cn("flex flex-col gap-2 rounded-lg bg-muted p-3", className)}
    >
      {hasFailed ? (
        <div className="flex h-64 flex-col items-center justify-center gap-3 text-center">
          <p role="status" className="type-body">
            {text.pictureFailed}
          </p>
          {/* Shows the picture again, and the browser then loads it again. */}
          <AppButton variant="secondary" onClick={() => setHasFailed(false)}>
            {text.tryAgain}
          </AppButton>
        </div>
      ) : (
        <>
          <img
            src={url}
            alt={text.pictureAlt}
            onError={() => setHasFailed(true)}
            className="h-64 w-full rounded-md object-contain"
          />
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              appButtonSizes.default,
              "text-primary"
            )}
          >
            <ZoomIn className="size-5" aria-hidden />
            {text.fullSize}
            <span className="sr-only">({text.newTab})</span>
          </a>
        </>
      )}
    </figure>
  )
}
