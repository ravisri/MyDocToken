import { FieldErrorText } from "@/components/app/FieldErrorText"
import { ProfileSection } from "@/components/app/ProfileSection"
import { SessionTimes } from "@/components/app/SessionTimes"
import { WeekdayPicker } from "@/components/app/WeekdayPicker"
import type { ProfilePartProps } from "@/lib/clinic-profile"

/** Part 2 of O2: the usual week. */
export function TimingsSection({
  profile,
  isReady,
  shownProblems,
  text,
  onProfileChange,
}: ProfilePartProps) {
  const eveningError = shownProblems.has("eveningTimes")
    ? text.timesError
    : shownProblems.has("overlap")
      ? text.overlapError
      : undefined

  return (
    <ProfileSection step={2} title={text.timings} isReady={isReady} text={text}>
      <WeekdayPicker
        name="weekdays"
        label={text.openOn}
        value={profile.weekdays}
        error={shownProblems.has("weekdays") ? text.weekdaysError : undefined}
        onValueChange={(weekdays) => onProfileChange({ weekdays })}
      />
      <div
        data-field="sessions"
        className="grid grid-cols-[repeat(auto-fit,minmax(min(18.75rem,100%),1fr))] items-start gap-3"
      >
        <SessionTimes
          type="morning"
          session={profile.morning}
          timesError={
            shownProblems.has("morningTimes") ? text.timesError : undefined
          }
          tokensError={
            shownProblems.has("morningTokens") ? text.tokensError : undefined
          }
          text={text}
          onSessionChange={(morning) => onProfileChange({ morning })}
        />
        <SessionTimes
          type="evening"
          session={profile.evening}
          timesError={eveningError}
          tokensError={
            shownProblems.has("eveningTokens") ? text.tokensError : undefined
          }
          text={text}
          onSessionChange={(evening) => onProfileChange({ evening })}
        />
      </div>
      <div>
        <div role="alert">
          {shownProblems.has("noSession") && (
            <FieldErrorText className="mt-1">
              {text.noSessionError}
            </FieldErrorText>
          )}
        </div>
        <p className="type-caption text-muted-foreground">
          {text.otherTimings}
        </p>
      </div>
    </ProfileSection>
  )
}
