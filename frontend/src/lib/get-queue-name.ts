import type { DoctorQueuePatient } from "@shared/doctor-queue"

import type { DoctorQueueText } from "@/pages/doctor-queue-text"

/** An emergency without a token, before the reception wrote down who it is. */
export function isUnknownEmergency({
  token,
  name,
}: Pick<DoctorQueuePatient, "token" | "name">): boolean {
  return token < 0 && name === null
}

/** The patient's name, or words in its place. The same everywhere on D1. */
export function getQueueName(
  patient: Pick<DoctorQueuePatient, "token" | "name">,
  text: DoctorQueueText
): string {
  if (isUnknownEmergency(patient)) return text.newPatient
  return patient.name ?? text.noName
}
