/** "Anitha Reddy" becomes "Anitha". Skips initials, so "K. Ramesh" becomes "Ramesh".
 * "Dr. Imran Khan" becomes "Dr. Imran". */
export function getFirstName(name: string): string {
  const [, title = "", rest = ""] =
    /^(dr\.?\s+)?(.*)$/is.exec(name.trim()) ?? []
  const first = rest.split(/\s+/).find((word) => !isInitial(word))
  return first ? title + first : name
}

/** "K", "K." or "K.V.". Telugu vowel signs (\p{M}) belong to the letter before them. */
function isInitial(word: string): boolean {
  return /^(\p{L}\p{M}*\.)*(\p{L}\p{M}*)?\.?$/u.test(word)
}
