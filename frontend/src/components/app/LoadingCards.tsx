import { Skeleton } from "@/components/ui/skeleton"

/** Grey shapes where doctor cards will appear. Pass the grid classes of the real list. */
export function LoadingCards({ className }: { className: string }) {
  return (
    <div aria-hidden className={className}>
      <Skeleton className="h-44 rounded-xl" />
      <Skeleton className="h-44 rounded-xl" />
      <Skeleton className="hidden h-44 rounded-xl lg:block" />
    </div>
  )
}
