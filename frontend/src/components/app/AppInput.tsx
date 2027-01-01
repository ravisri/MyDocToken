import type { ComponentProps } from "react"
import { cn } from "cn"

import { Input } from "@/components/ui/input"

/** shadcn's Input with our 48px height, clear border and focus outline. */
export function AppInput({ className, ...props }: ComponentProps<"input">) {
  return (
    <Input
      className={cn(
        "h-(--control) rounded-lg border-input bg-card px-4 text-[1.0625rem] font-[420] focus-visible:border-input focus-visible:ring-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid aria-invalid:ring-0 md:text-[1.0625rem]",
        className
      )}
      {...props}
    />
  )
}
