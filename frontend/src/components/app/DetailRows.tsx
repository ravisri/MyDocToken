import type { ReactNode } from "react"

type DetailRowsProps = { rows: { label: string; value: ReactNode }[] }

/** Labels on the left, values on the right. */
export function DetailRows({ rows }: DetailRowsProps) {
  return (
    <dl className="type-body">
      {rows.map(({ label, value }) => (
        <div key={label} className="flex justify-between gap-4 py-1.5">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="min-w-0 text-right font-semibold wrap-break-word">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
