import type { ComponentProps } from "react"
import { cn } from "cn"

import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

type AppSelectProps<Value extends string> = Omit<
  ComponentProps<typeof NativeSelect>,
  "size" | "value" | "onChange" | "children"
> & {
  value: Value
  options: { value: Value; label: string }[]
  onValueChange: (value: Value) => void
}

/** shadcn's select with our 48px height, clear border and focus outline. Phones open their own list. */
export function AppSelect<Value extends string>({
  options,
  onValueChange,
  className,
  ...props
}: AppSelectProps<Value>) {
  return (
    <NativeSelect
      // shadcn puts className on the box around the select, so reach inside it.
      className={cn(
        "[&>select]:h-(--control) [&>select]:cursor-pointer [&>select]:rounded-lg [&>select]:border-input [&>select]:bg-card [&>select]:pr-10 [&>select]:pl-4 [&>select]:type-body [&>select]:focus-visible:border-input [&>select]:focus-visible:ring-0 [&>select]:focus-visible:outline-3 [&>select]:focus-visible:outline-offset-2 [&>select]:focus-visible:outline-ring [&>select]:focus-visible:outline-solid [&>svg]:right-3 [&>svg]:size-5 [&>svg]:text-foreground",
        className
      )}
      onChange={(event) => {
        const chosen = options.find(({ value }) => value === event.target.value)
        if (chosen) onValueChange(chosen.value)
      }}
      {...props}
    >
      {options.map(({ value, label }) => (
        <NativeSelectOption key={value} value={value}>
          {label}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  )
}
