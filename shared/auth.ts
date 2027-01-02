/** POST /auth/google */
export type GoogleSignInRequest = {
  /** The one-time code from Google's popup */
  code: string
}

export type SampleAccountKey = "patient" | "receptionist" | "doctor" | "owner" | "admin"

/** Development only. GET /auth/sample-accounts sends a list, empty when it is off. */
export type SampleAccount = {
  key: SampleAccountKey
  /** The role in words, for the button */
  label: string
  name: string
}

/** POST /auth/sample. Development only. */
export type SampleSignInRequest = {
  account: SampleAccountKey
}

/** What someone does at a clinic. Patients have no role, and neither have our admins: see isAdmin. */
export type ClinicRole = "RECEPTIONIST" | "DOCTOR" | "OWNER"

/** The signed-in user. Sent by GET /me and by every way to sign in. */
export type CurrentUser = {
  id: string
  name: string
  email: string
  /** Our own super admin, who checks clinics. Use it only to decide what to show, like the roles. */
  isAdmin: boolean
  /**
   * Where they work, sorted by name. Empty for most people. Use it only to decide what to show:
   * the server checks the role on every request.
   */
  clinics: {
    id: string
    name: string
    role: ClinicRole
    /** Their account is linked to a doctor here, so the doctor pages work. Also for an owner. */
    isDoctor: boolean
  }[]
}
