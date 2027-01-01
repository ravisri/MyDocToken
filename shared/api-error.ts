/** Every error code the API can send. Add a code here before using it in the backend. */
export type ApiErrorCode =
  | "VALIDATION"
  | "UNAUTHENTICATED"
  | "NOT_FOUND"
  | "SERVICE_UNAVAILABLE"
  | "INTERNAL"

/** The body of every failed API response. */
export type ApiErrorBody = {
  error: {
    code: ApiErrorCode
    message: string
    /** Field name to problem, for example { limit: "Expected number" } */
    fields: Record<string, string>
  }
}
