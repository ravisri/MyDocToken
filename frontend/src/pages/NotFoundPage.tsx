import { cn } from "cn"
import { Link } from "react-router-dom"

import { appButtonSizes } from "@/components/app/AppButton"
import { buttonVariants } from "@/components/ui/button"

export function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col items-center justify-center gap-4 p-4 text-center">
      <h1 className="type-title">Page not found</h1>
      <p className="type-body text-muted-foreground">
        This page does not exist, or it is not ready yet.
      </p>
      {/* A link that looks like a button, so it stays a real link for screen readers */}
      <Link to="/" className={cn(buttonVariants(), appButtonSizes.default)}>
        Go to home
      </Link>
    </main>
  )
}
