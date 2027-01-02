import { UTR_LENGTH } from "@shared/bookings"

const GROUP = 4

/** Only the digits, and never more than a UTR number has. */
export function toUtrDigits(input: string): string {
  return input.replace(/\D/g, "").slice(0, UTR_LENGTH)
}

/** "123456789012" becomes "1234 5678 9012", as UPI apps show it. */
export function formatUtr(digits: string): string {
  return digits.replace(/(.{4})(?=.)/g, "$1 ")
}

/** Where the cursor belongs in formatUtr(), after this many digits. */
export function getUtrCursor(digitsBefore: number): number {
  const spaces = Math.max(0, Math.ceil(digitsBefore / GROUP) - 1)
  return digitsBefore + spaces
}
