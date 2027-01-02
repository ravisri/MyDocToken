import { useState, type FormEvent, type ReactNode } from "react"
import {
  CLINIC_DRAFT_LIMITS,
  removeDoctorTitle,
  type ClinicDraft,
} from "@shared/clinic-draft"
import { MapPin, Stethoscope, UserRound } from "lucide-react"

import { findAreaNear, useAreas } from "@/api/doctors"
import { AppAutocomplete } from "@/components/app/AppAutocomplete"
import { AppInput } from "@/components/app/AppInput"
import { ChoicePicker } from "@/components/app/ChoicePicker"
import { ClinicLocation } from "@/components/app/ClinicLocation"
import { FormField } from "@/components/app/FormField"
import { changeOwnerRole, cleanDraft, getDraftErrors } from "@/lib/clinic-setup"
import type { StartClinicText } from "@/pages/start-clinic-text"

type StartClinicFormProps = {
  id: string
  /** The page keeps it, so it is still there when the owner comes back to change it. */
  draft: ClinicDraft
  /** Of the signed-in person, who is often the doctor. */
  userName: string
  text: StartClinicText
  /** Gets the latest draft: the location arrives while the owner types. */
  onDraftChange: (update: (latest: ClinicDraft) => ClinicDraft) => void
  onSubmit: (draft: ClinicDraft) => void
  /** The button, and what went wrong. Phones show them at the bottom of the screen instead. */
  children: ReactNode
}

/** Name, doctor and place of a new clinic. */
export function StartClinicForm({
  id,
  draft,
  userName,
  text,
  onDraftChange,
  onSubmit,
  children,
}: StartClinicFormProps) {
  // Errors show after the first try, and then disappear as they are corrected.
  const [showErrors, setShowErrors] = useState(false)
  const errors = showErrors ? getDraftErrors(draft, text) : {}
  const { data: areaList } = useAreas()
  const suggestions = (areaList?.areas ?? []).map(({ name, city }) => ({
    value: `${name}, ${city}`,
    label: name,
    detail: city,
    city,
  }))

  function change(changes: Partial<ClinicDraft>) {
    onDraftChange((latest) => ({ ...latest, ...changes }))
  }

  /** Also fills in the area and town, if we know them and the owner has typed neither. */
  async function changeLocation(location: ClinicDraft["location"]) {
    change({ location })
    if (!location || draft.area || draft.city) return
    const found = await findAreaNear(location)
    if (!found) return
    onDraftChange((latest) =>
      latest.location === location && !latest.area && !latest.city
        ? { ...latest, area: found.name, city: found.city }
        : latest
    )
  }

  /** A suggestion fills in both boxes, so the same area is always spelled the same way. */
  function changeArea(typed: string) {
    const picked = suggestions.find(({ value }) => value === typed)
    change(picked ? { area: picked.label, city: picked.city } : { area: typed })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const [firstWrong] = Object.keys(getDraftErrors(draft, text))
    setShowErrors(firstWrong !== undefined)
    if (firstWrong !== undefined) {
      event.currentTarget
        .querySelector<HTMLElement>(`[name="${firstWrong}"]`)
        ?.focus()
      return
    }
    onSubmit(cleanDraft(draft))
  }

  return (
    <form
      id={id}
      noValidate
      aria-label={text.title}
      onSubmit={handleSubmit}
      className="flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground md:gap-5 md:p-6"
    >
      <FormField label={text.clinicName} error={errors.name} hasLiveError>
        {(props) => (
          <AppInput
            {...props}
            name="name"
            autoComplete="organization"
            placeholder={text.clinicNameExample}
            maxLength={CLINIC_DRAFT_LIMITS.name}
            value={draft.name}
            onChange={({ target }) => change({ name: target.value })}
          />
        )}
      </FormField>
      <ChoicePicker
        name="isOwnerDoctor"
        label={text.areYouDoctor}
        options={[
          { value: "yes", label: text.yes, icon: Stethoscope },
          { value: "no", label: text.no, icon: UserRound },
        ]}
        value={draft.isOwnerDoctor ? "yes" : "no"}
        onValueChange={(answer) =>
          onDraftChange((latest) =>
            changeOwnerRole(latest, answer === "yes", userName)
          )
        }
      />
      <FormField
        label={text.doctorName}
        error={errors.doctorName}
        hasLiveError
        note={text.moreDoctors}
      >
        {(props) => (
          <div className="relative">
            <span
              aria-hidden
              className="absolute inset-y-0 left-4 flex items-center type-body text-muted-foreground"
            >
              {text.doctorTitle}
            </span>
            <AppInput
              {...props}
              name="doctorName"
              autoComplete="off"
              className="pl-14"
              maxLength={CLINIC_DRAFT_LIMITS.doctorName}
              value={draft.doctorName}
              onChange={({ target }) => change({ doctorName: target.value })}
              // "Dr." is already in front of the box.
              onBlur={() =>
                change({ doctorName: removeDoctorTitle(draft.doctorName) })
              }
            />
          </div>
        )}
      </FormField>
      <div className="flex flex-col gap-3">
        <div>
          <h2 className="type-label">{text.location}</h2>
          <p className="type-caption text-muted-foreground">
            {text.locationDetail}
          </p>
        </div>
        <ClinicLocation
          location={draft.location}
          text={text}
          onLocationChange={(location) => void changeLocation(location)}
        />
        <FormField label={text.street} error={errors.address} hasLiveError>
          {(props) => (
            <AppInput
              {...props}
              name="address"
              autoComplete="off"
              placeholder={text.streetExample}
              maxLength={CLINIC_DRAFT_LIMITS.address}
              value={draft.address}
              onChange={({ target }) => change({ address: target.value })}
            />
          )}
        </FormField>
        <div className="grid items-start gap-3 sm:grid-cols-2">
          <FormField label={text.area} error={errors.area} hasLiveError>
            {(props) => (
              <AppAutocomplete
                {...props}
                name="area"
                autoComplete="off"
                icon={MapPin}
                suggestions={suggestions}
                placeholder={text.areaExample}
                maxLength={CLINIC_DRAFT_LIMITS.area}
                value={draft.area}
                onValueChange={changeArea}
              />
            )}
          </FormField>
          <FormField label={text.town} error={errors.city} hasLiveError>
            {(props) => (
              <AppInput
                {...props}
                name="city"
                autoComplete="off"
                placeholder={text.townExample}
                maxLength={CLINIC_DRAFT_LIMITS.city}
                value={draft.city}
                onChange={({ target }) => change({ city: target.value })}
              />
            )}
          </FormField>
        </div>
      </div>
      {children}
    </form>
  )
}
