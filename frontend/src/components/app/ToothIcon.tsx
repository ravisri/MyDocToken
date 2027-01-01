import type { ComponentProps } from "react"

/** From the design, because lucide has no tooth. Used the same way as a lucide icon. */
export function ToothIcon(props: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 5.5C10.5 4.3 8.8 3.5 7.2 3.5 4.7 3.5 3 5.6 3 8.4c0 2.6 1.3 3.9 1.8 6.1.5 2.3.6 6 2.7 6 2.2 0 1.9-5.5 4.5-5.5s2.3 5.5 4.5 5.5c2.1 0 2.2-3.7 2.7-6 .5-2.2 1.8-3.5 1.8-6.1 0-2.8-1.7-4.9-4.2-4.9-1.6 0-3.3.8-4.8 2Z" />
    </svg>
  )
}
