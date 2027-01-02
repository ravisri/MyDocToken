import { CLINIC_PROFILE_LIMITS } from "@shared/clinic-profile"
import { ShieldCheck } from "lucide-react"

import { AppInput } from "@/components/app/AppInput"
import { FormField } from "@/components/app/FormField"
import { PaymentModePicker } from "@/components/app/PaymentModePicker"
import { ProfileSection } from "@/components/app/ProfileSection"
import { toWholeNumber, type ProfilePartProps } from "@/lib/clinic-profile"

/** Part 3 of O2: the fee, and how patients pay it. */
export function PaymentSection({
  profile,
  isReady,
  shownProblems,
  canUseUpi,
  text,
  onProfileChange,
}: ProfilePartProps & { canUseUpi: boolean }) {
  return (
    <ProfileSection step={3} title={text.payment} isReady={isReady} text={text}>
      <FormField
        label={text.fee}
        error={shownProblems.has("fee") ? text.feeError : undefined}
        hasLiveError
      >
        {(props) => (
          <div className="relative max-w-60">
            <span
              aria-hidden
              className="absolute inset-y-0 left-4 flex items-center type-body text-muted-foreground"
            >
              ₹
            </span>
            <AppInput
              {...props}
              name="fee"
              inputMode="numeric"
              autoComplete="off"
              className="pl-9"
              value={profile.fee ?? ""}
              onChange={({ target }) =>
                onProfileChange({
                  fee: toWholeNumber(target.value, CLINIC_PROFILE_LIMITS.fee),
                })
              }
            />
          </div>
        )}
      </FormField>
      <PaymentModePicker
        value={profile.paymentMode}
        canUseUpi={canUseUpi}
        text={text}
        onValueChange={(paymentMode) => onProfileChange({ paymentMode })}
      />
      {profile.paymentMode === "UPI" && (
        <div>
          <FormField
            label={text.upiId}
            error={shownProblems.has("upiId") ? text.upiIdError : undefined}
            hasLiveError
          >
            {(props) => (
              <AppInput
                {...props}
                name="upiId"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder={text.upiIdExample}
                maxLength={CLINIC_PROFILE_LIMITS.upiId}
                value={profile.upiId}
                onChange={({ target }) =>
                  onProfileChange({ upiId: target.value })
                }
              />
            )}
          </FormField>
          <p className="mt-2 flex gap-2 type-caption">
            <ShieldCheck className="size-5 shrink-0 text-primary" aria-hidden />
            {text.upiIdNote}
          </p>
        </div>
      )}
    </ProfileSection>
  )
}
