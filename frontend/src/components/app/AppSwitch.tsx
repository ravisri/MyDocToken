import { useId } from "react"
import { cn } from "cn"
import type { LucideIcon } from "lucide-react"

import { Switch } from "@/components/ui/switch"

type AppSwitchProps = {
  label: string
  /** With an icon, the label comes first and the switch stands at the end of the line. */
  icon?: LucideIcon
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  className?: string
}

/** shadcn's switch in the design's size, with its label. Tapping the label works too. */
export function AppSwitch({
  label,
  icon: Icon,
  checked,
  onCheckedChange,
  className,
}: AppSwitchProps) {
  const labelId = useId()

  return (
    <label
      className={cn(
        "flex min-h-(--control) cursor-pointer items-center type-label",
        Icon ? "gap-3" : "gap-2",
        className
      )}
    >
      {Icon && <Icon className="size-5 shrink-0 text-primary" aria-hidden />}
      <Switch
        aria-labelledby={labelId}
        checked={checked}
        onCheckedChange={(isOn) => onCheckedChange(isOn)}
        // The thumb sits inside shadcn's component, so its size and colour are set from here.
        className={cn(
          "rounded-full focus-visible:ring-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid data-[size=default]:h-8 data-[size=default]:w-13 data-unchecked:border-input data-unchecked:bg-card [&>span]:size-5! [&>span]:rounded-full data-checked:[&>span]:translate-x-6! data-checked:[&>span]:bg-primary-foreground! data-unchecked:[&>span]:translate-x-1! data-unchecked:[&>span]:bg-input!",
          Icon && "order-last"
        )}
      />
      <span id={labelId} className={Icon && "min-w-0 grow"}>
        {label}
      </span>
    </label>
  )
}
