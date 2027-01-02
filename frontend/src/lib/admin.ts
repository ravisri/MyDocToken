/** A2. Opens after sign-in for our super admins, until A1 is built. */
export const ADMIN_CLINICS_PATH = "/admin/clinics"

/** A3. The ID comes from the list of A2. */
export function toAdminClinicPage(clinicId: string) {
  return `${ADMIN_CLINICS_PATH}/${clinicId}`
}
