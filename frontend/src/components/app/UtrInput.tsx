import { useLayoutEffect, useRef, useState, type ComponentProps } from "react"
import { cn } from "cn"

import { AppInput } from "@/components/app/AppInput"
import { formatUtr, getUtrCursor, toUtrDigits } from "@/lib/utr"

type UtrInputProps = Omit<
  ComponentProps<typeof AppInput>,
  "value" | "onChange" | "ref"
> & {
  /** Only digits. Shown in groups of four. */
  value: string
  onValueChange: (digits: string) => void
}

/** A 12-digit payment number. Spaces are added while the patient types or pastes. */
export function UtrInput({
  value,
  onValueChange,
  className,
  ...props
}: UtrInputProps) {
  const ref = useRef<HTMLInputElement>(null)
  // An object, so that the same place twice still moves the cursor.
  const [cursor, setCursor] = useState<{ at: number } | null>(null)

  // Adding a space would throw the cursor to the end, so put it back after the digit typed.
  useLayoutEffect(() => {
    if (cursor) ref.current?.setSelectionRange(cursor.at, cursor.at)
  }, [cursor])

  return (
    <AppInput
      {...props}
      ref={ref}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      className={cn(
        "h-14 text-xl font-[650] tracking-[0.04em] tabular-nums md:text-xl",
        className
      )}
      value={formatUtr(value)}
      onChange={({ target }) => {
        const before = target.value.slice(0, target.selectionStart ?? undefined)
        setCursor({ at: getUtrCursor(toUtrDigits(before).length) })
        onValueChange(toUtrDigits(target.value))
      }}
    />
  )
}
