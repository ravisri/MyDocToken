import type { ReactNode } from "react"
import {
  CLINIC_PROFILE_LIMITS,
  type MedicalCouncil,
} from "@shared/clinic-profile"
import type { Specialization } from "@shared/doctors"

import { AppInput } from "@/components/app/AppInput"
import { AppSelect } from "@/components/app/AppSelect"
import { FormField } from "@/components/app/FormField"
import { PhoneInput } from "@/components/app/PhoneInput"
import { ProfileSection } from "@/components/app/ProfileSection"
import {
  specializationIds,
  specializations,
} from "@/components/app/specializations"
import type { ProfilePartProps } from "@/lib/clinic-profile"
import { useLanguageStore } from "@/stores/language-store"

type DoctorDetailsSectionProps = ProfilePartProps & {
  /** The certificate, which is not saved together with the rest. */
  children: ReactNode
}

/** Part 1 of O2: who the doctor is, and how to check it. */
export function DoctorDetailsSection({
  profile,
  isReady,
  shownProblems,
  text,
  onProfileChange,
  children,
}: DoctorDetailsSectionProps) {
  const language = useLanguageStore((state) => state.language)
  const councils = Object.entries(text.councils) as [MedicalCouncil, string][]
  const specializationOptions: {
    value: Specialization | ""
    label: string
  }[] = [
    { value: "", label: text.choose },
    ...specializationIds.map((id) => ({
      value: id,
      label: specializations[id].name[language],
    })),
  ]

  return (
    <ProfileSection step={1} title={text.doctor} isReady={isReady} text={text}>
      <div className={pairClass}>
        <FormField
          label={text.registrationNumber}
          error={
            shownProblems.has("registrationNumber")
              ? text.registrationNumberError
              : undefined
          }
          hasLiveError
        >
          {(props) => (
            <AppInput
              {...props}
              name="registrationNumber"
              autoComplete="off"
              maxLength={CLINIC_PROFILE_LIMITS.registrationNumber}
              value={profile.registrationNumber}
              onChange={({ target }) =>
                onProfileChange({ registrationNumber: target.value })
              }
            />
          )}
        </FormField>
        <FormField label={text.council}>
          {(props) => (
            <AppSelect
              {...props}
              name="medicalCouncil"
              className="w-full"
              value={profile.medicalCouncil}
              options={councils.map(([value, label]) => ({ value, label }))}
              onValueChange={(medicalCouncil) =>
                onProfileChange({ medicalCouncil })
              }
            />
          )}
        </FormField>
      </div>
      <div className={pairClass}>
        <FormField
          label={text.specialization}
          error={
            shownProblems.has("specialization")
              ? text.specializationError
              : undefined
          }
          hasLiveError
        >
          {(props) => (
            <AppSelect
              {...props}
              name="specialization"
              className="w-full"
              value={profile.specialization ?? ""}
              options={specializationOptions}
              onValueChange={(specialization) =>
                onProfileChange({ specialization: specialization || null })
              }
            />
          )}
        </FormField>
        <FormField
          label={text.phone}
          note={text.phoneNote}
          error={shownProblems.has("phone") ? text.phoneError : undefined}
          hasLiveError
        >
          {(props) => (
            <PhoneInput
              {...props}
              name="phone"
              autoComplete="off"
              value={profile.phone}
              onValueChange={(phone) => onProfileChange({ phone })}
            />
          )}
        </FormField>
      </div>
      {children}
    </ProfileSection>
  )
}

/** Side by side when each gets at least 200px. */
const pairClass =
  "grid grid-cols-[repeat(auto-fit,minmax(min(12.5rem,100%),1fr))] items-start gap-4"
