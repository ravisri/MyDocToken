/** The only file that reads frontend settings. */
export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "/api/v1"
).replace(/\/+$/, "")

/** True under `npm run dev`. A production build leaves out code behind it. */
export const IS_DEVELOPMENT = import.meta.env.DEV

/** Public ID that tells Google which app is asking. Empty until it is set in .env. */
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? ""

/**
 * Opens directions in a map. {lat} and {lng} become the clinic's position.
 * Empty hides the "Get directions" button.
 */
export const DIRECTIONS_URL = import.meta.env.VITE_DIRECTIONS_URL ?? ""

/** Where our admin looks up a doctor's registration. Empty hides "Open council list". */
export const COUNCIL_URL_TELANGANA =
  import.meta.env.VITE_COUNCIL_URL_TELANGANA ?? ""
export const COUNCIL_URL_ANDHRA_PRADESH =
  import.meta.env.VITE_COUNCIL_URL_ANDHRA_PRADESH ?? ""
