import type { ComponentProps } from "react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"

/** Focus and disabled looks from the design, in place of shadcn's faint ring and fading. */
const sharedClass =
  "gap-2 rounded-lg bg-clip-border text-base font-semibold focus-visible:ring-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100"

/** Our button sizes, added on top of shadcn's Button so components/ui stays untouched. */
export const appButtonSizes = {
  /** 48px, the smallest size the design allows on phones */
  default: `${sharedClass} h-(--control) px-5`,
  /** 64px */
  large: `${sharedClass} h-(--control-lg) px-6`,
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
