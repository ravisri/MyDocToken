import { useSampleAccounts, useSampleSignIn } from "@/api/auth"
import { AppButton } from "@/components/app/AppButton"
import { FieldErrorText } from "@/components/app/FieldErrorText"

/**
 * Signs in as a sample person of each role. Shown only under `npm run dev`, and only when the
 * backend has DEV_SIGN_IN_ENABLED on. English only, because patients never see it.
 */
export function SampleSignIn() {
  const { data: accounts = [] } = useSampleAccounts()
  const signIn = useSampleSignIn()

  if (accounts.length === 0) return null

  return (
    <section
      aria-labelledby="sample-sign-in"
      className="flex flex-col gap-2 rounded-lg border border-dashed p-3"
    >
      <h2 id="sample-sign-in" className="type-caption text-muted-foreground">
        Development only: sign in as
      </h2>
      <div className="grid grid-cols-2 gap-2">
        {accounts.map(({ key, label, name }) => (
          <AppButton
            key={key}
            variant="outline"
            className="px-2"
            title={name}
            disabled={signIn.isPending}
            onClick={() => signIn.mutate({ account: key })}
          >
            {label}
          </AppButton>
        ))}
      </div>
      {signIn.error && (
        <div role="alert">
          <FieldErrorText>{signIn.error.message}</FieldErrorText>
        </div>
      )}
    </section>
  )
}
