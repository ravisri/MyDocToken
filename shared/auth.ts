/** POST /auth/google */
export type GoogleSignInRequest = {
  /** The one-time code from Google's popup */
  code: string
}

/** The signed-in user. Sent by GET /me and POST /auth/google. */
export type CurrentUser = {
  id: string
  name: string
  email: string
}
