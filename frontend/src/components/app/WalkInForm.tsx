import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react"
import type { AddWalkInRequest, WalkInPayment } from "@shared/walk-ins"

import { useKnownPatients } from "@/api/walk-ins"
import { KnownPatients } from "@/components/app/KnownPatients"
import { PatientFields } from "@/components/app/PatientFields"
import { PaymentPicker } from "@/components/app/PaymentPicker"
import { formatFee } from "@/lib/booking-rows"
import { getPatientErrors, type TypedPatient } from "@/lib/patient-errors"
import { isMobileNumber } from "@/lib/phone"
import type { WalkInText } from "@/pages/walk-in-text"

/** What the reception typed. The page keeps it, so it is still there after "Undo". */
export type WalkInFields = TypedPatient & { payment: WalkInPayment | null }

const payments: WalkInPayment[] = ["CASH", "UPI", "LATER"]

export const emptyWalkIn: WalkInFields = {
  phone: "",
  name: "",
  age: "",
  payment: null,
}

type WalkInFormProps = {
  id: string
  clinicId: string
  /** In rupees */
  fee: number
  fields: WalkInFields
  text: WalkInText
  /** Puts the cursor in the first field when the form opens. */
  hasFocus: boolean
  onFieldsChange: (fields: WalkInFields) => void
  onSubmit: (request: Omit<AddWalkInRequest, "sessionId">) => void
  /** The button, and what went wrong. Phones show them at the bottom of the screen instead. */
  children: ReactNode
}

/** Who came to the desk, and how they pay. */
export function WalkInForm({
  id,
  clinicId,
  fee,
  fields,
  text,
  hasFocus,
  onFieldsChange,
  onSubmit,
  children,
}: WalkInFormProps) {
  const formRef = useRef<HTMLFormElement>(null)
  // Errors show after the first try, and then disappear as they are corrected.
  const [showErrors, setShowErrors] = useState(false)
  const errors = showErrors ? getErrors(fields, text) : {}

  const { phone } = fields
  const { data: known } = useKnownPatients(
    clinicId,
    isMobileNumber(phone) ? phone : null
  )

  useEffect(() => {
    if (hasFocus) focusField(formRef.current, "phone")
  }, [hasFocus])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const [firstWrong] = Object.keys(getErrors(fields, text))
    setShowErrors(firstWrong !== undefined)
    if (firstWrong !== undefined || fields.payment === null) {
      focusField(event.currentTarget, firstWrong ?? "payment")
      return
    }
    onSubmit({
      phone,
      name: fields.name.trim(),
      age: Number(fields.age),
      payment: fields.payment,
    })
  }

  return (
    <form
      ref={formRef}
      id={id}
      noValidate
      aria-label={text.patient}
      onSubmit={handleSubmit}
      className="flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground lg:gap-5 lg:p-6"
    >
      <PatientFields
        patient={fields}
        errors={errors}
        text={text}
        onChange={(patient) => onFieldsChange({ ...fields, ...patient })}
      >
        {known && known.patients.length > 0 && (
          <KnownPatients
            patients={known.patients}
            name={fields.name}
            text={text}
            onChoose={({ name, age }) =>
              onFieldsChange({ ...fields, name, age: String(age) })
            }
          />
        )}
      </PatientFields>
      <PaymentPicker
        name="payment"
        label={text.howToPay(formatFee(fee))}
        options={payments}
        optionLabels={text.payment}
        value={fields.payment}
        error={errors.payment}
        onValueChange={(payment) => onFieldsChange({ ...fields, payment })}
      />
      {children}
    </form>
  )
}

/** Only the fields that are wrong, in the order of the form. */
function getErrors(
  fields: WalkInFields,
  text: WalkInText
): Partial<Record<keyof WalkInFields, string>> {
  const errors: Partial<Record<keyof WalkInFields, string>> = getPatientErrors(
    fields,
    text
  )
  if (fields.payment === null) errors.payment = text.paymentError
  return errors
}

function focusField(form: HTMLFormElement | null, name: string) {
  form?.querySelector<HTMLElement>(`[name="${name}"]`)?.focus()
}
