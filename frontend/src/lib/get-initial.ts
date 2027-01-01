/** "Dr. Lakshmi Rao" becomes "L", and "Suresh K." becomes "S". */
export function getInitial(name: string) {
  return name.replace(/^dr\.?\s+/i, "").charAt(0)
}
