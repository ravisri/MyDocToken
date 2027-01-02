import { useState, type FormEvent } from "react"
import type { ClinicBooking, EditPatientRequest } from "@shared/clinic-bookings"

import { AppButton } from "@/components/app/AppButton"
import { PatientFields } from "@/components/app/PatientFields"
import { getPatientErrors, type TypedPatient } from "@/lib/patient-errors"
import { toTypedPhone } from "@/lib/phone"
import type { BookingDetailsText } from "@/pages/booking-details-text"
import { walkInText } from "@/pages/walk-in-text"
import { useLanguageStore } from "@/stores/language-store"

type EditPatientFormProps = {
  patient: ClinicBooking["patient"]
  isSaving: boolean
  /** Why saving did not work. */
  problem: string | null
  text: BookingDetailsText
  onSave: (patient: EditPatientRequest) => void
  onClose: () => void
}

/** Corrects who a booking is for. Starts with what is saved now. */
export function EditPatientForm({
  patient,
  isSaving,
  problem,
  text,
  onSave,
  onClose,
}: EditPatientFormProps) {
  const fieldText = walkInText[useLanguageStore((state) => state.language)]
  const [typed, setTyped] = useState<TypedPatient>({
    phone: toTypedPhone(patient.phone ?? ""),
    name: patient.name ?? "",
    age: patient.age?.toString() ?? "",
  })
  // Errors show after the first try, and then disappear as they are corrected.
  const [showErrors, setShowErrors] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return
    const [firstWrong] = Object.keys(getPatientErrors(typed, fieldText))
    setShowErrors(firstWrong !== undefined)
    if (firstWrong !== undefined) {
      event.currentTarget
        .querySelector<HTMLElement>(`[name="${firstWrong}"]`)
        ?.focus()
      return
    }
    onSave({
      phone: typed.phone,
      name: typed.name.trim(),
      age: Number(typed.age),
    })
  }

  return (
    <form
      noValidate
      aria-label={text.edit}
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
    >
      <PatientFields
        patient={typed}
        errors={showErrors ? getPatientErrors(typed, fieldText) : {}}
        text={fieldText}
        onChange={setTyped}
      />
      <p role="alert" className="type-label text-destructive empty:hidden">
        {problem}
      </p>
      <div className="flex flex-wrap gap-3">
        <AppButton
          type="button"
          variant="outline"
          onClick={onClose}
          className="flex-[1_1_7.5rem] border-input bg-card hover:bg-accent dark:bg-card dark:hover:bg-accent"
        >
          {text.close}
        </AppButton>
        <AppButton
          type="submit"
          // Not "disabled" while waiting: that would take the keyboard focus away.
          aria-disabled={isSaving}
          className="flex-[1_1_8.75rem] aria-disabled:cursor-wait aria-disabled:opacity-70"
        >
          {isSaving ? text.saving : text.save}
        </AppButton>
      </div>
    </form>
  )
}
