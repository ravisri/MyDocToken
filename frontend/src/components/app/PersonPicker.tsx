import { useId, type ReactNode } from "react"
import type { FamilyMember } from "@shared/family"
import { cn } from "cn"
import { Check, UserPlus } from "lucide-react"

import { getInitial } from "@/lib/get-initial"
import type { PatientDetailsText } from "@/pages/patient-details-text"

/** "SELF", "NEW" or the ID of a family member. */
export type PersonKey = string

export function getPersonKey({ id, relation }: FamilyMember): PersonKey {
  // The user gets an ID with their first booking, so do not depend on it.
  return relation === "SELF" || id === null ? "SELF" : id
}

type PersonPickerProps = {
  members: FamilyMember[]
  value: PersonKey
  text: PatientDetailsText
  onValueChange: (value: PersonKey) => void
}

/** Choose who the token is for: the user, someone in the family, or a new person. */
export function PersonPicker({
  members,
  value,
  text,
  onValueChange,
}: PersonPickerProps) {
  const name = useId()

  function renderOption(
    key: PersonKey,
    picture: ReactNode,
    pictureClass: string,
    title: string,
    detail: string | null
  ) {
    const checked = key === value
    return (
      <label
        key={key}
        className={cn(
          "relative flex min-w-0 flex-col items-center gap-2 rounded-lg border px-2 pt-4 pb-3 text-center has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
          checked
            ? "border-primary bg-secondary text-secondary-foreground inset-ring inset-ring-primary"
            : "border-input bg-card hover:bg-accent"
        )}
      >
        <input
          type="radio"
          name={name}
          checked={checked}
          onChange={() => onValueChange(key)}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
        />
        {checked && (
          <span
            aria-hidden
            className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground"
          >
            <Check className="size-4" />
          </span>
        )}
        <span
          aria-hidden
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-full type-heading",
            pictureClass
          )}
        >
          {picture}
        </span>
        <span className="max-w-full">
          <span className="block type-label wrap-break-word">{title}</span>
          {detail && <span className="block type-caption">{detail}</span>}
        </span>
      </label>
    )
  }

  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 type-heading">{text.who}</legend>
      <div className="grid grid-cols-3 gap-2">
        {members.map((member) =>
          renderOption(
            getPersonKey(member),
            getInitial(member.name),
            member.relation === "SELF"
              ? "bg-dusk text-dusk-foreground"
              : "bg-info-soft text-info-soft-foreground",
            getFirstName(member.name),
            member.relation && text.relation[member.relation]
          )
        )}
        {renderOption(
          "NEW",
          <UserPlus className="size-5" />,
          "bg-secondary text-secondary-foreground",
          text.add,
          text.newPerson
        )}
      </div>
    </fieldset>
  )
}

function getFirstName(name: string) {
  return name.split(" ")[0]
}
