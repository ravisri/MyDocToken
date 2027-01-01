import { cn } from "cn"
import { encode } from "uqr"

type UpiQrCodeProps = {
  link: string
  /** For screen readers. */
  label: string
  className?: string
}

/** White space that scanners need around the code, in squares. */
const QUIET_ZONE = 4

/** Always dark on white, also in dark mode: many UPI apps cannot scan light on dark. */
export function UpiQrCode({ link, label, className }: UpiQrCodeProps) {
  const { data, size } = encode(link, { ecc: "M", border: QUIET_ZONE })
  const path = data
    .flatMap((row, y) =>
      row.map((isDark, x) => (isDark ? `M${x} ${y}h1v1h-1z` : ""))
    )
    .join("")

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className={cn("aspect-square max-w-full rounded-md bg-white", className)}
    >
      <path d={path} className="fill-turn-foreground" />
    </svg>
  )
}
