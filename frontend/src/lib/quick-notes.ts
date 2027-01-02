/** Finds the phrase as a sentence of its own: not "Fever" in "Fever for 2 days." */
function toPattern(phrase: string) {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  return new RegExp(
    `(?<=^|[.!?]\\s+|\\n)${escaped}(?:\\.|(?=\\s*(?:\\n|$)))[ \\t]*`,
    "gi"
  )
}

export function hasQuickNote(notes: string, phrase: string): boolean {
  return toPattern(phrase).test(notes)
}

/** Adds "Fever." at the end, or takes it out. What the doctor typed stays as it is. */
export function toggleQuickNote(notes: string, phrase: string): string {
  if (hasQuickNote(notes, phrase)) {
    return notes.replace(toPattern(phrase), "").trimEnd()
  }
  const text = notes.trimEnd()
  if (text === "") return `${phrase}.`
  return `${text}${/[.!?,;:]$/.test(text) ? "" : "."} ${phrase}.`
}
