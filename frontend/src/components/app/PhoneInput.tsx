import { useLayoutEffect, useRef, useState, type ComponentProps } from "react"

import { AppInput } from "@/components/app/AppInput"
import { formatTypedPhone, getPhoneCursor, toTypedPhone } from "@/lib/phone"

type PhoneInputProps = Omit<
  ComponentProps<typeof AppInput>,
  "value" | "onChange" | "ref" | "className"
> & {
  /** Only digits, without +91. Shown as "98765 43210". */
  value: string
  onValueChange: (digits: string) => void
}

/** An Indian mobile number. Takes only digits, and adds the space while someone types or pastes. */
export function PhoneInput({
  value,
  onValueChange,
  ...props
}: PhoneInputProps) {
  const ref = useRef<HTMLInputElement>(null)
  // An object, so that the same place twice still moves the cursor.
  const [cursor, setCursor] = useState<{ at: number } | null>(null)

  // Adding the space would throw the cursor to the end, so put it back after the digit typed.
  useLayoutEffect(() => {
    if (cursor) ref.current?.setSelectionRange(cursor.at, cursor.at)
  }, [cursor])

  return (
    <div className="relative">
      <span
        aria-hidden
        className="absolute inset-y-0 left-3.5 flex items-center type-body text-muted-foreground"
      >
        +91
      </span>
      <AppInput
        {...props}
        ref={ref}
        type="tel"
        inputMode="numeric"
        className="pl-14"
        value={formatTypedPhone(value)}
        onChange={({ target }) => {
          const before = target.value.slice(
            0,
            target.selectionStart ?? undefined
          )
          setCursor({ at: getPhoneCursor(toTypedPhone(before).length) })
          onValueChange(toTypedPhone(target.value))
        }}
      />
    </div>
  )
}
