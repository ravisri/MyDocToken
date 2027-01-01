import type { ComponentProps } from "react"
import { cn } from "cn"

import { Textarea } from "@/components/ui/textarea"

/** shadcn's Textarea with the same border, text size and focus outline as AppInput. */
export function AppTextarea({
  className,
  ...props
}: ComponentProps<"textarea">) {
  return (
    <Textarea
      className={cn(
        "min-h-22 resize-y rounded-lg border-input bg-card px-4 py-2.5 text-[1.0625rem] leading-[1.6] font-[420] focus-visible:border-input focus-visible:ring-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid md:text-[1.0625rem]",
        className
      )}
      {...props}
    />
  )
}
