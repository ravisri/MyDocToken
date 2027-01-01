import type { Area } from "@shared/doctors"

/** The API accepts "Hanamkonda" and "Hanamkonda, Warangal", so this does too. */
export function isSameArea({ name, city }: Area, typed: string) {
  const value = typed.toLowerCase()
  return (
    value === name.toLowerCase() || value === `${name}, ${city}`.toLowerCase()
  )
}
