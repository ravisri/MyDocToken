import { useState } from "react"
import {
  GoogleOAuthProvider,
  useGoogleLogin,
  useGoogleOAuth,
} from "@react-oauth/google"
import { CircleAlert, LogIn } from "lucide-react"

import { useSignIn } from "@/api/auth"
import { AppButton } from "@/components/app/AppButton"
import { GOOGLE_CLIENT_ID } from "@/lib/env"
import {
  getSignInErrorKey,
  type SignInErrorKey,
  type SignInText,
} from "@/pages/sign-in-text"

/** Loads Google's script, then shows the button. */
export function GoogleSignInButton({ text }: { text: SignInText }) {
  const [scriptFailed, setScriptFailed] = useState(false)

  if (!GOOGLE_CLIENT_ID) {
    return <SignInError message={text.errors.notSetUp} />
  }
  if (scriptFailed) {
    return <SignInError message={text.errors.scriptFailed} />
  }

  return (
    <GoogleOAuthProvider
      clientId={GOOGLE_CLIENT_ID}
      onScriptLoadError={() => setScriptFailed(true)}
    >
      <PopupButton text={text} />
    </GoogleOAuthProvider>
  )
}

function PopupButton({ text }: { text: SignInText }) {
  const { scriptLoadedSuccessfully } = useGoogleOAuth()
  const [popupError, setPopupError] = useState<SignInErrorKey>()
  const signIn = useSignIn()

  const openGooglePopup = useGoogleLogin({
    flow: "auth-code",
    onSuccess: ({ code }) => signIn.mutate({ code }),
    onError: () => setPopupError("popupFailed"),
    onNonOAuthError: ({ type }) => {
      // Closing the popup is the user's choice, so it needs no message.
      if (type === "popup_failed_to_open") {
        setPopupError("popupBlocked")
      }
    },
  })

  function handleClick() {
    setPopupError(undefined)
    signIn.reset()
    openGooglePopup()
  }

  const errorKey =
    popupError ?? (signIn.error ? getSignInErrorKey(signIn.error) : undefined)

  return (
    <>
      {errorKey && <SignInError message={text.errors[errorKey]} />}
      <AppButton
        onClick={handleClick}
        disabled={!scriptLoadedSuccessfully || signIn.isPending}
      >
        <LogIn className="size-5" aria-hidden />
        {signIn.isPending ? text.signingIn : text.continueWithGoogle}
      </AppButton>
    </>
  )
}

function SignInError({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="flex gap-2 rounded-lg bg-destructive-soft p-3 type-caption text-destructive-soft-foreground"
    >
      <CircleAlert className="size-5 shrink-0" aria-hidden />
      <span>{message}</span>
    </p>
  )
}
