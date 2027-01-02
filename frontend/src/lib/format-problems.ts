import type { Problem } from "@shared/bookings"

import { patientDetailsText } from "@/pages/patient-details-text"
import type { Language } from "@/stores/language-store"

/** "Fever, Pain". Empty when the patient did not say. */
export function formatProblems(
  problems: Problem[],
  language: Language
): string {
  const names = patientDetailsText[language].problem
  return problems.map((problem) => names[problem]).join(", ")
}
