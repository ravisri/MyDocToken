import {
  CLINIC_PROFILE_LIMITS,
  type ClinicSession,
} from "@shared/clinic-profile"
import { cn } from "cn"
import { Sunrise, Sunset } from "lucide-react"

import { AppSelect } from "@/components/app/AppSelect"
import { AppSwitch } from "@/components/app/AppSwitch"
import { FieldErrorText } from "@/components/app/FieldErrorText"
import { FormField } from "@/components/app/FormField"
import { NumberStepper } from "@/components/app/NumberStepper"
import { clinicTimes, getMinutesEach } from "@/lib/clinic-profile"
import { formatTime } from "@/lib/format-session"
import type { CompleteProfileText } from "@/pages/complete-profile-text"
import { useLanguageStore } from "@/stores/language-store"

const icons = { morning: Sunrise, evening: Sunset }

type SessionTimesProps = {
  type: keyof typeof icons
  session: ClinicSession
  /** About the two times together. */
  timesError?: string
  tokensError?: string
  text: CompleteProfileText
  onSessionChange: (session: ClinicSession) => void
}

/** The usual morning or evening: open or not, from when to when, and how many tokens. */
export function SessionTimes({
  type,
  session,
  timesError,
  tokensError,
  text,
  onSessionChange,
}: SessionTimesProps) {
  const language = useLanguageStore((state) => state.language)
  const times = clinicTimes.map((time) => ({
    value: time,
    label: formatTime(time, language, { withMinutes: true }),
  }))
  const minutesEach = getMinutesEach(session)

  function change(changes: Partial<ClinicSession>) {
    onSessionChange({ ...session, ...changes })
  }

  return (
    <div
      role="group"
      aria-label={text[type]}
      className="flex min-w-0 flex-col rounded-lg border px-4 py-2"
    >
      <AppSwitch
        label={text[type]}
        icon={icons[type]}
        checked={session.isOpen}
        onCheckedChange={(isOpen) => change({ isOpen })}
      />
      {session.isOpen && (
        <div className="flex flex-col gap-3 pt-1 pb-2">
          <div>
            <div
              className={cn(
                "grid gap-2",
                // Under each other where the times would be cut off. Telugu times are longer.
                language === "te"
                  ? "grid-cols-[repeat(auto-fit,minmax(min(10.5rem,100%),1fr))]"
                  : "grid-cols-[repeat(auto-fit,minmax(7.25rem,1fr))]"
              )}
            >
              <FormField label={text.from}>
                {(props) => (
                  <AppSelect
                    {...props}
                    name={`${type}Start`}
                    className={timeClass}
                    value={session.start}
                    options={times}
                    onValueChange={(start) => change({ start })}
                  />
                )}
              </FormField>
              <FormField label={text.to}>
                {(props) => (
                  <AppSelect
                    {...props}
                    name={`${type}End`}
                    className={timeClass}
                    value={session.end}
                    options={times}
                    onValueChange={(end) => change({ end })}
                  />
                )}
              </FormField>
            </div>
            <div role="alert">
              {timesError && (
                <FieldErrorText className="mt-1">{timesError}</FieldErrorText>
              )}
            </div>
          </div>
          <FormField label={text.tokens} error={tokensError} hasLiveError>
            {(props) => (
              <div className="flex flex-wrap items-center gap-2">
                <NumberStepper
                  {...props}
                  name={`${type}Tokens`}
                  max={CLINIC_PROFILE_LIMITS.tokens}
                  value={session.tokens}
                  lessLabel={text.tokenLess[type]}
                  moreLabel={text.tokenMore[type]}
                  onValueChange={(tokens) => change({ tokens })}
                />
                <p
                  role="status"
                  className="min-w-16 flex-1 type-caption text-muted-foreground"
                >
                  {minutesEach !== undefined && text.minutesEach(minutesEach)}
                </p>
              </div>
            )}
          </FormField>
        </div>
      )}
    </div>
  )
}

/** Less space inside than other lists, so that "10:30 am" fits on small phones. */
const timeClass =
  "w-full [&>select]:pr-8 [&>select]:pl-3 [&>svg]:right-2.5 sm:[&>select]:pr-10 sm:[&>select]:pl-4"
