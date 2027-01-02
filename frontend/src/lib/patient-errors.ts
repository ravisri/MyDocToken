import { isAge } from "@/lib/age"
import { isMobileNumber } from "@/lib/phone"
import type { WalkInText } from "@/pages/walk-in-text"

/** A patient as the reception types it. */
export type TypedPatient = {
  /** Only digits, without +91 */
  phone: string
  name: string
  age: string
}

export type PatientErrors = Partial<Record<keyof TypedPatient, string>>

/** Only the fields that are wrong, in the order of the form. */
export function getPatientErrors(
  { phone, name, age }: TypedPatient,
  text: WalkInText
): PatientErrors {
  const errors: PatientErrors = {}
  if (!isMobileNumber(phone)) {
    errors.phone = phone.length < 10 ? text.phoneError : text.notMobileError
  }
  if (!name.trim()) errors.name = text.nameError
  if (!isAge(age)) errors.age = age ? text.ageRangeError : text.ageError
  return errors
}
