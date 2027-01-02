/** "+91 98765 43210" and "098765 43210" become "9876543210". */
export function toPhoneDigits(input: string): string {
  const digits = input.replace(/\D/g, "")
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2)
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1)
  return digits
}

/** Indian mobile numbers have 10 digits and start with 6 to 9. The server checks the same. */
export function isMobileNumber(digits: string): boolean {
  return /^[6-9]\d{9}$/.test(digits)
}

/** "9876543210" becomes "98765 43210". */
export function formatPhone(digits: string): string {
  return digits.replace(/^(\d{5})(\d{5})$/, "$1 $2")
}

const PHONE_LENGTH = 10
const FIRST_GROUP = 5

/** Only the digits of a number that is being typed or pasted, and never more than 10. */
export function toTypedPhone(input: string): string {
  return toPhoneDigits(input).replace(/^0+/, "").slice(0, PHONE_LENGTH)
}

/** Like formatPhone(), but also for a number that is not complete: "987654" becomes "98765 4". */
export function formatTypedPhone(digits: string): string {
  return digits.replace(/^(\d{5})(?=\d)/, "$1 ")
}

/** Where the cursor belongs in formatTypedPhone(), after this many digits. */
export function getPhoneCursor(digitsBefore: number): number {
  return digitsBefore > FIRST_GROUP ? digitsBefore + 1 : digitsBefore
}
