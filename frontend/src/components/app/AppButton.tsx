import type { ComponentProps } from "react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"

/** Our button sizes, added on top of shadcn's Button so components/ui stays untouched. */
export const appButtonSizes = {
  /** 48px, the smallest size the design allows on phones */
  default: "h-(--control) gap-2 rounded-lg px-5 text-base font-semibold",
  /** 64px */
  large: "h-(--control-lg) gap-2 rounded-lg px-6 text-base font-semibold",
}

type AppButtonProps = Omit<
  ComponentProps<typeof Button>,
  "size" | "className"
> & {
  size?: keyof typeof appButtonSizes
  className?: string
}

export function AppButton({
  size = "default",
  className,
  ...props
}: AppButtonProps) {
  return <Button className={cn(appButtonSizes[size], className)} {...props} />
}
