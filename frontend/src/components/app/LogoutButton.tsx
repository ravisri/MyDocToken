import { cn } from "cn"
import { LoaderCircle, LogOut } from "lucide-react"

import { useCurrentUser, useSignOut } from "@/api/auth"
import { AppButton } from "@/components/app/AppButton"
import { patientNavText } from "@/components/app/patient-nav-text"
import { useLanguageStore } from "@/stores/language-store"

type LogoutButtonProps = {
  /** Shows the words on every screen size. */
  hasLabel?: boolean
  className?: string
}

/** Shown only when signed in. Phones and tablets show just the icon, unless it has a label. */
export function LogoutButton({
  hasLabel = false,
  className,
}: LogoutButtonProps) {
  const language = useLanguageStore((state) => state.language)
  const text = patientNavText[language]
  const { data: user } = useCurrentUser()
  const signOut = useSignOut()

  if (!user) return null

  // After a successful logout, RequireSignIn opens the sign-in page.
  return (
    <div className="relative">
      <AppButton
        variant="outline"
        disabled={signOut.isPending}
        onClick={() => signOut.mutate()}
        className={cn(
          "w-(--control) border-input bg-card px-0 text-foreground hover:bg-accent lg:w-auto lg:px-5 dark:bg-card dark:hover:bg-accent",
          className
        )}
      >
        {/* Logging out can take a few seconds, and small screens show only the icon. */}
        {signOut.isPending ? (
          <LoaderCircle
            className="size-5 animate-spin motion-reduce:animate-none"
            aria-hidden
          />
        ) : (
          <LogOut className="size-5" aria-hidden />
        )}
        <span className={cn(!hasLabel && "sr-only lg:not-sr-only")}>
          {signOut.isPending ? text.loggingOut : text.logout}
        </span>
      </AppButton>
      {signOut.isError && (
        <p
          role="alert"
          className={cn(
            "mt-2 rounded-lg bg-destructive-soft px-3 py-2 type-caption text-destructive-soft-foreground",
            // In a menu there is space below the button. In a header it floats over the page.
            !hasLabel && "absolute top-full right-0 z-20 w-60 shadow-float"
          )}
        >
          {text.logoutFailed}
        </p>
      )}
    </div>
  )
}
