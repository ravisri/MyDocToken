import { cn } from "cn"
import { LogOut } from "lucide-react"

import { useCurrentUser, useSignOut } from "@/api/auth"
import { AppButton } from "@/components/app/AppButton"
import { patientNavText } from "@/components/app/patient-nav-text"
import { useLanguageStore } from "@/stores/language-store"

/** Shown only when signed in. Phones and tablets show just the icon. */
export function LogoutButton({ className }: { className?: string }) {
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
        <LogOut className="size-5" aria-hidden />
        <span className="sr-only lg:not-sr-only">{text.logout}</span>
      </AppButton>
      {signOut.isError && (
        <p
          role="alert"
          className="absolute top-full right-0 z-20 mt-2 w-60 rounded-lg bg-destructive-soft px-3 py-2 type-caption text-destructive-soft-foreground shadow-float"
        >
          {text.logoutFailed}
        </p>
      )}
    </div>
  )
}
