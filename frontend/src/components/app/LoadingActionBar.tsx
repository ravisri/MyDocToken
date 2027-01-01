import { Skeleton } from "@/components/ui/skeleton"

/** Keeps the place of the phone action bar, so the bottom menu does not flash first. */
export function LoadingActionBar() {
  return (
    <div aria-hidden>
      <Skeleton className="h-(--control) rounded-lg" />
      <Skeleton className="mx-auto mt-2 h-5.5 w-3/4" />
    </div>
  )
}
