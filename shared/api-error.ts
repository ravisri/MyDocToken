/** Every error code the API can send. Add a code here before using it in the backend. */
export type ApiErrorCode =
  | "VALIDATION"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "SEAT_FULL"
  | "SESSION_CLOSED"
  | "UPI_NOT_READY"
  | "HOLD_EXPIRED"
  | "EXTEND_LIMIT"
  | "IMAGE_NOT_VALID"
  | "ALREADY_REVIEWED"
  | "QUEUE_CHANGED"
  | "QUEUE_NOT_OPEN"
  | "DOCTOR_NOT_LINKED"
  | "ALREADY_IN_QUEUE"
  | "BOOKING_CHANGED"
  | "CLINIC_CHANGED"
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
