import {
  CLINIC_DRAFT_LIMITS,
  removeDoctorTitle,
  type ClinicDraft,
  type ClinicDraftResponse,
} from "@shared/clinic-draft"

import type { StartClinicText } from "@/pages/start-clinic-text"

/** O1 */
export const START_CLINIC_PATH = "/clinic/new"
/** O2 */
export const CLINIC_SETUP_PATH = "/clinic/setup"
/** O3. Sends people to O1 or O2 when they have not sent a clinic yet. */
export const CLINIC_STATUS_PATH = "/clinic/status"

/** Link state for O2: opens the form of a clinic that is already sent. */
export const openProfileForm = { opensForm: true }

export function opensProfileForm(linkState: unknown): boolean {
  return (
    typeof linkState === "object" &&
    linkState !== null &&
    "opensForm" in linkState
  )
}

/** Verified or blocked: the owner can no longer change it on O1 and O2. */
export function isDecided({ verified, blockedReason }: ClinicDraftResponse) {
  return verified !== null || blockedReason !== null
}

type TextField = keyof typeof CLINIC_DRAFT_LIMITS
export type ClinicDraftErrors = Partial<Record<TextField, string>>

/** The form of someone who has not started yet: most owners are the doctor. */
export function getNewDraft(userName: string): ClinicDraft {
  return {
    name: "",
    isOwnerDoctor: true,
    doctorName: toDoctorName(userName),
    address: "",
    area: "",
    city: "",
    location: null,
  }
}

/** Fills in the user's own name, and takes it out again. A typed name stays. */
export function changeOwnerRole(
  draft: ClinicDraft,
  isOwnerDoctor: boolean,
  userName: string
): ClinicDraft {
  const ownName = toDoctorName(userName)
  const doctorName = isOwnerDoctor
    ? draft.doctorName.trim() || ownName
    : draft.doctorName === ownName
      ? ""
      : draft.doctorName
  return { ...draft, isOwnerDoctor, doctorName }
}

/** As the server saves it. */
export function cleanDraft(draft: ClinicDraft): ClinicDraft {
  return {
    ...draft,
    name: draft.name.trim(),
    doctorName: removeDoctorTitle(draft.doctorName),
    address: draft.address.trim(),
    area: draft.area.trim(),
    city: draft.city.trim(),
  }
}

/** Only the fields that are wrong, in the order of the form. */
export function getDraftErrors(
  draft: ClinicDraft,
  text: StartClinicText
): ClinicDraftErrors {
  const { name, doctorName, address, area, city } = cleanDraft(draft)
  const errors: ClinicDraftErrors = {}
  if (!name) errors.name = text.clinicNameError
  if (!doctorName) errors.doctorName = text.doctorNameError
  if (!address) errors.address = text.streetError
  if (!area) errors.area = text.areaError
  if (!city) errors.city = text.townError
  return errors
}

export function isSameDraft(a: ClinicDraft, b: ClinicDraft): boolean {
  return (
    a.name === b.name &&
    a.isOwnerDoctor === b.isOwnerDoctor &&
    a.doctorName === b.doctorName &&
    a.address === b.address &&
    a.area === b.area &&
    a.city === b.city &&
    a.location?.latitude === b.location?.latitude &&
    a.location?.longitude === b.location?.longitude
  )
}

function toDoctorName(userName: string) {
  return removeDoctorTitle(userName).slice(0, CLINIC_DRAFT_LIMITS.doctorName)
}
