import type { ApiErrorCode } from "../../../shared/api-error.js"

/** Throw this anywhere in a route or service to send a planned error to the browser. */
export class AppError extends Error {
  readonly status: number
  readonly code: ApiErrorCode
  readonly fields: Record<string, string>

  constructor(
    status: number,
    code: ApiErrorCode,
    message: string,
    fields: Record<string, string> = {}
  ) {
    super(message)
    this.status = status
    this.code = code
    this.fields = fields
  }
}
