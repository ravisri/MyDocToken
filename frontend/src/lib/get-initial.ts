/** "Dr. Lakshmi Rao" becomes "L", and "suresh k." becomes "S". */
export function getInitial(name: string) {
  return name
    .replace(/^dr\.?\s+/i, "")
    .charAt(0)
    .toUpperCase()
}
