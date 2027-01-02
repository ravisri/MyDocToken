import { useEffect, useState } from "react"
import { cn } from "cn"
import { Check, Copy } from "lucide-react"

import { AppButton } from "@/components/app/AppButton"

/** How long "Copied" stays. */
const COPIED_MS = 3000

type CopyButtonProps = {
  value: string
  label: string
  copiedLabel: string
  /** false when the browser did not allow it. */
  onCopy: (worked: boolean) => void
  className?: string
}

export function CopyButton({
  value,
  label,
  copiedLabel,
  onCopy,
  className,
}: CopyButtonProps) {
  // Counts the copies, so that a second one starts the 3 seconds again.
  const [copies, setCopies] = useState(0)
  const isCopied = copies > 0

  useEffect(() => {
    if (copies === 0) return
    const timeout = setTimeout(() => setCopies(0), COPIED_MS)
    return () => clearTimeout(timeout)
  }, [copies])

  async function handleClick() {
    try {
      await navigator.clipboard.writeText(value)
      setCopies((count) => count + 1)
      onCopy(true)
    } catch {
      setCopies(0)
      onCopy(false)
    }
  }

  const Icon = isCopied ? Check : Copy
  return (
    <>
      <AppButton
        variant="outline"
        onClick={() => void handleClick()}
        className={cn("w-28 shrink-0 border-input bg-card px-2", className)}
      >
        <Icon className="size-5" aria-hidden />
        {isCopied ? copiedLabel : label}
      </AppButton>
      <span role="status" className="sr-only">
        {isCopied && copiedLabel}
      </span>
    </>
  )
}
