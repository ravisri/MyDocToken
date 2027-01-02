import type { ReactNode } from "react"

import { AppInput } from "@/components/app/AppInput"
import { FormField } from "@/components/app/FormField"
import { PhoneInput } from "@/components/app/PhoneInput"
import type { PatientErrors, TypedPatient } from "@/lib/patient-errors"
import type { WalkInText } from "@/pages/walk-in-text"

type PatientFieldsProps = {
  patient: TypedPatient
  errors: PatientErrors
  text: WalkInText
  onChange: (patient: TypedPatient) => void
  /** Between the phone number and the name. */
  children?: ReactNode
}

/** Phone number, name and age, as the reception types them. */
export function PatientFields({
  patient,
  errors,
  text,
  onChange,
  children,
}: PatientFieldsProps) {
  return (
    <>
      <FormField label={text.phone} error={errors.phone}>
        {(props) => (
          <PhoneInput
            {...props}
            name="phone"
            autoComplete="off"
            value={patient.phone}
            onValueChange={(phone) => onChange({ ...patient, phone })}
          />
        )}
      </FormField>
      {children}
      <div className="grid grid-cols-[minmax(0,1fr)_5.5rem] gap-3">
        <FormField label={text.name} error={errors.name}>
          {(props) => (
            <AppInput
              {...props}
              name="name"
              autoComplete="off"
              maxLength={80}
              value={patient.name}
              onChange={(event) =>
                onChange({ ...patient, name: event.target.value })
              }
            />
          )}
        </FormField>
        <FormField label={text.age} error={errors.age}>
          {(props) => (
            <AppInput
              {...props}
              name="age"
              inputMode="numeric"
              autoComplete="off"
              maxLength={3}
              value={patient.age}
              onChange={(event) =>
                onChange({
                  ...patient,
                  age: event.target.value.replace(/\D/g, ""),
                })
              }
            />
          )}
        </FormField>
      </div>
    </>
  )
}
