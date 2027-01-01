import { useId } from "react"
import { cn } from "cn"

import { Switch } from "@/components/ui/switch"

type AppSwitchProps = {
  label: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  className?: string
}

/** shadcn's switch in the design's size, with its label. Tapping the label works too. */
export function AppSwitch({
  label,
  checked,
  onCheckedChange,
  className,
}: AppSwitchProps) {
  const labelId = useId()

  return (
    <label
      className={cn(
        "flex min-h-(--control) cursor-pointer items-center gap-2 type-label",
        className
      )}
    >
      <Switch
        aria-labelledby={labelId}
        checked={checked}
        onCheckedChange={(isOn) => onCheckedChange(isOn)}
        // The thumb sits inside shadcn's component, so its size and colour are set from here.
        className="rounded-full focus-visible:ring-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid data-[size=default]:h-8 data-[size=default]:w-13 data-unchecked:border-input data-unchecked:bg-card [&>span]:size-5! [&>span]:rounded-full data-checked:[&>span]:translate-x-6! data-checked:[&>span]:bg-primary-foreground! data-unchecked:[&>span]:translate-x-1! data-unchecked:[&>span]:bg-input!"
      />
      <span id={labelId}>{label}</span>
    </label>
  )
}
