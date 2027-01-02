/** POST /auth/google */
export type GoogleSignInRequest = {
  /** The one-time code from Google's popup */
  code: string
}

/** What someone does at a clinic. Patients have no role. */
export type ClinicRole = "RECEPTIONIST" | "DOCTOR" | "OWNER"

/** The signed-in user. Sent by GET /me and POST /auth/google. */
export type CurrentUser = {
  id: string
  name: string
  email: string
  /**
   * Where they work, sorted by name. Empty for most people. Use it only to decide what to show:
   * the server checks the role on every request.
   */
  clinics: { id: string; name: string; role: ClinicRole }[]
}
