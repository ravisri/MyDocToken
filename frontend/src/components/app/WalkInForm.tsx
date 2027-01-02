import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react"
import type { AddWalkInRequest, WalkInPayment } from "@shared/walk-ins"

import { useKnownPatients } from "@/api/walk-ins"
import { AppInput } from "@/components/app/AppInput"
import { FormField } from "@/components/app/FormField"
import { KnownPatients } from "@/components/app/KnownPatients"
import { PaymentPicker } from "@/components/app/PaymentPicker"
import { PhoneInput } from "@/components/app/PhoneInput"
import { isAge } from "@/lib/age"
import { formatFee } from "@/lib/booking-rows"
import { isMobileNumber } from "@/lib/phone"
import type { WalkInText } from "@/pages/walk-in-text"

/** What the reception typed. The page keeps it, so it is still there after "Undo". */
export type WalkInFields = {
  /** Only digits, without +91 */
  phone: string
  name: string
  age: string
  payment: WalkInPayment | null
}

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
      <FormField label={text.phone} error={errors.phone}>
        {(props) => (
          <PhoneInput
            {...props}
            name="phone"
            autoComplete="off"
            value={fields.phone}
            onValueChange={(phone) => onFieldsChange({ ...fields, phone })}
          />
        )}
      </FormField>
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
      <div className="grid grid-cols-[minmax(0,1fr)_5.5rem] gap-3">
        <FormField label={text.name} error={errors.name}>
          {(props) => (
            <AppInput
              {...props}
              name="name"
              autoComplete="off"
              maxLength={80}
              value={fields.name}
              onChange={(event) =>
                onFieldsChange({ ...fields, name: event.target.value })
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
              value={fields.age}
              onChange={(event) =>
                onFieldsChange({
                  ...fields,
                  age: event.target.value.replace(/\D/g, ""),
                })
              }
            />
          )}
        </FormField>
      </div>
      <PaymentPicker
        name="payment"
        label={text.howToPay(formatFee(fee))}
        value={fields.payment}
        error={errors.payment}
        text={text}
        onValueChange={(payment) => onFieldsChange({ ...fields, payment })}
      />
      {children}
    </form>
  )
}

/** Only the fields that are wrong, in the order of the form. */
function getErrors(
  { phone, name, age, payment }: WalkInFields,
  text: WalkInText
): Partial<Record<keyof WalkInFields, string>> {
  const errors: Partial<Record<keyof WalkInFields, string>> = {}
  if (!isMobileNumber(phone)) {
    errors.phone = phone.length < 10 ? text.phoneError : text.notMobileError
  }
  if (!name.trim()) errors.name = text.nameError
  if (!isAge(age)) errors.age = age ? text.ageRangeError : text.ageError
  if (payment === null) errors.payment = text.paymentError
  return errors
}

function focusField(form: HTMLFormElement | null, name: string) {
  form?.querySelector<HTMLElement>(`[name="${name}"]`)?.focus()
}
