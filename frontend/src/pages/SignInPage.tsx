import { Bell, ShieldCheck, Ticket, Users } from "lucide-react"
import { Link, Navigate, useLocation, useSearchParams } from "react-router-dom"

import { useCurrentUser } from "@/api/auth"
import { GoogleSignInButton } from "@/components/app/GoogleSignInButton"
import { LanguageButton } from "@/components/app/LanguageButton"
import { PatientFooter } from "@/components/app/PatientFooter"
import { PatientHeader } from "@/components/app/PatientHeader"
import { SampleSignIn } from "@/components/app/SampleSignIn"
import { ThemeButton } from "@/components/app/ThemeButton"
import { TokenBird } from "@/components/app/TokenBird"
import { IS_DEVELOPMENT } from "@/lib/env"
import { readPageOwnerId } from "@/lib/page-owner"
import { getSafeNextPath } from "@/lib/safe-next-path"
import { getStartPath } from "@/lib/staff-clinic"
import { signInText, type SignInText } from "@/pages/sign-in-text"
import { useLanguageStore } from "@/stores/language-store"

/** S1. Opened as /sign-in?next=/where-to-go-after */
export function SignInPage() {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const { data: user } = useCurrentUser()
  const language = useLanguageStore((state) => state.language)
  const text = signInText[language]

  // Runs for people already signed in, and again right after a successful sign-in.
  if (user) {
    const nextPath = getSafeNextPath(searchParams.get("next"))
    // When a session ended by itself, only the same person returns to their page.
    const pageOwnerId = readPageOwnerId(location.state)
    const isOthersPage = pageOwnerId !== undefined && pageOwnerId !== user.id
    // Staff who did not ask for a certain page start at work.
    const path =
      isOthersPage || nextPath === "/" ? getStartPath(user) : nextPath
    return <Navigate to={path} replace />
  }

  return (
    <div className="flex min-h-svh flex-col bg-feather md:bg-background">
      <PatientHeader section="home" />
      <div className="flex grow flex-col md:mx-auto md:w-full md:max-w-262 md:px-6 md:pt-6 md:pb-16">
        <div className="flex grow flex-col md:grow-0 md:flex-row md:overflow-hidden md:rounded-xl md:border md:bg-card">
          <WelcomePanel text={text} />
          <SignInPanel text={text} />
        </div>
      </div>
      <PatientFooter />
    </div>
  )
}

/** Phone: app name, language and bird. Desktop: benefits and bird, on the left. */
function WelcomePanel({ text }: { text: SignInText }) {
  const benefits = [
    { icon: Ticket, label: text.benefitQueue },
    { icon: Bell, label: text.benefitAlert },
    { icon: Users, label: text.benefitFamily },
  ]

  return (
    <div className="flex flex-col gap-4 bg-feather px-4 pt-3 text-feather-foreground md:flex-1 md:justify-between md:gap-6 md:px-10 md:pt-10">
      <header className="flex items-center justify-between gap-3 md:hidden">
        <p className="type-heading">MyDocToken</p>
        <div className="flex items-center gap-1">
          <LanguageButton className="border-transparent px-2" />
          <ThemeButton className="border-transparent" />
        </div>
      </header>

      <ul className="hidden flex-col gap-3 md:flex">
        {benefits.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-3 type-body">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-card text-primary">
              <Icon className="size-5" aria-hidden />
            </span>
            {label}
          </li>
        ))}
      </ul>

      <TokenBird className="mx-auto -mb-px w-55 md:w-75" />
    </div>
  )
}

function SignInPanel({ text }: { text: SignInText }) {
  return (
    <main className="flex grow flex-col gap-4 rounded-t-xl bg-card px-4 pt-6 pb-4 text-card-foreground md:flex-1 md:justify-center md:gap-6 md:rounded-none md:px-10 md:py-12">
      <div>
        <h1 className="type-title">{text.title}</h1>
        <p className="mt-1 type-body">{text.subtitle}</p>
      </div>

      <div className="flex flex-col gap-2">
        <GoogleSignInButton text={text} />
      </div>
      {IS_DEVELOPMENT && <SampleSignIn />}

      <p className="flex gap-2 type-caption">
        <ShieldCheck className="size-5 shrink-0 text-primary" aria-hidden />
        <span>
          {text.privacyNote}{" "}
          <Link
            to="/privacy"
            className="text-primary underline underline-offset-3 hover:text-foreground"
          >
            {text.privacyLink}
          </Link>
          .
        </span>
      </p>
      <p className="type-caption text-muted-foreground">{text.staffNote}</p>
    </main>
  )
}
