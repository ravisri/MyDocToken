const MAX_AGE = 120

/** Whole years, as typed. 0 is a baby. The server checks the same. */
export function isAge(input: string): boolean {
  return /^\d{1,3}$/.test(input.trim()) && Number(input) <= MAX_AGE
}
