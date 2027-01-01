/** "Anitha Reddy" becomes "Anitha". Skips initials, so "K. Ramesh" becomes "Ramesh". */
export function getFirstName(name: string): string {
  const words = name.trim().split(/\s+/)
  return words.find((word) => !isInitial(word)) ?? name
}

/** "K", "K." or "K.V.". Telugu vowel signs (\p{M}) belong to the letter before them. */
function isInitial(word: string): boolean {
  return /^(\p{L}\p{M}*\.)*(\p{L}\p{M}*)?\.?$/u.test(word)
}
