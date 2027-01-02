import type { ErrorRequestHandler, RequestHandler } from "express"
import { MulterError } from "multer"
import { ZodError } from "zod"
import type { ApiErrorBody } from "../../../shared/api-error.js"
import { AppError } from "../lib/app-error.js"

/** Runs when no route matched. */
export const notFound: RequestHandler = (req) => {
  throw new AppError(404, "NOT_FOUND", `No route for ${req.method} ${req.path}`)
}

function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error

  if (error instanceof ZodError) {
    const fields: Record<string, string> = {}
    for (const issue of error.issues) {
      fields[issue.path.join(".")] ??= issue.message
    }
    return new AppError(422, "VALIDATION", "Some values are not valid", fields)
  }

  // A form with a file. Too large is the only problem our own pages can cause.
  if (error instanceof MulterError) {
    return error.code === "LIMIT_FILE_SIZE"
      ? new AppError(413, "IMAGE_NOT_VALID", "The picture is too large")
      : new AppError(422, "VALIDATION", "The form is not valid")
  }

  // body-parser marks broken JSON with this type
  if (error instanceof SyntaxError && "type" in error && error.type === "entity.parse.failed") {
    return new AppError(422, "VALIDATION", "The request body is not valid JSON")
  }

  return new AppError(500, "INTERNAL", "Something went wrong")
}

/** The one place that turns errors into responses. Express needs all four parameters. */
export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error)
    return
  }

  const appError = toAppError(error)
  // Full details stay in the server log; the browser gets only the safe message.
  if (appError.status >= 500) console.error(error)

  const body: ApiErrorBody = {
    error: {
      code: appError.code,
      message: appError.message,
      fields: appError.fields,
    },
  }
  res.status(appError.status).json(body)
}
