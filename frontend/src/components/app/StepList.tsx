import type { LucideIcon } from "lucide-react"

type StepListProps = {
  steps: { icon: LucideIcon; title: string; detail: string }[]
}

/** Numbered by order: each circle is joined to the next one by a line. */
export function StepList({ steps }: StepListProps) {
  return (
    <ol>
      {steps.map(({ icon: Icon, title, detail }) => (
        <li
          key={title}
          className="relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 pb-5 not-last:before:absolute not-last:before:top-10 not-last:before:bottom-0 not-last:before:left-[19px] not-last:before:w-0.5 not-last:before:bg-border last:pb-0"
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
            <Icon className="size-5" aria-hidden />
          </span>
          <div>
            <p className="type-label">{title}</p>
            <p className="type-caption text-muted-foreground">{detail}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
