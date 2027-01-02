import type { ApiErrorBody, ApiErrorCode } from "@shared/api-error"

import { API_BASE_URL } from "./env"

/** NETWORK and BAD_RESPONSE happen in the browser, so the API never sends them. */
export type ClientErrorCode = ApiErrorCode | "NETWORK" | "BAD_RESPONSE"

export class ApiError extends Error {
  /** HTTP status, or 0 when no response arrived. */
  readonly status: number
  readonly code: ClientErrorCode
  readonly fields: Record<string, string>

  constructor(
    status: number,
    code: ClientErrorCode,
    message: string,
    fields: Record<string, string> = {}
  ) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.code = code
    this.fields = fields
  }
}

export type QueryParams = Record<string, string | number | undefined>

function buildUrl(path: string, params: QueryParams = {}) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) search.set(key, String(value))
  }
  const query = search.toString()
  return `${API_BASE_URL}${path}${query ? `?${query}` : ""}`
}

/** Full address of a file from the API, for <img> and links. */
export function toApiUrl(path: string): string {
  return buildUrl(path)
}

function isApiErrorBody(body: unknown): body is ApiErrorBody {
  return (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof body.error === "object" &&
    body.error !== null &&
    "code" in body.error
  )
}

/** Sends the request and turns every kind of failure into an ApiError. */
async function request<T>(url: string, options: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, { ...options, credentials: "include" })
  } catch (error) {
    if (options.signal?.aborted) throw error
    throw new ApiError(0, "NETWORK", "Could not reach the server")
  }

  // 204 means success with nothing to read, such as after logout.
  if (response.status === 204) return undefined as T

  // A sleeping host or a wrong address can answer with HTML instead of JSON.
  const body: unknown = await response.json().catch(() => undefined)

  if (!response.ok && isApiErrorBody(body)) {
    const { code, message, fields } = body.error
    throw new ApiError(response.status, code, message, fields)
  }
  if (!response.ok || body === undefined) {
    throw new ApiError(
      response.status,
      "BAD_RESPONSE",
      "The server sent an unexpected answer"
    )
  }

  return body as T
}

/** T is the response type from shared/. Pass signal so TanStack Query can cancel old requests. */
export function apiGet<T>(
  path: string,
  options: { params?: QueryParams; signal?: AbortSignal } = {}
): Promise<T> {
  return request<T>(buildUrl(path, options.params), { signal: options.signal })
}

/** T is the response type from shared/. The body, if any, is sent as JSON. */
export function apiPost<T>(path: string, body?: object): Promise<T> {
  return send<T>("POST", path, body)
}

/** Like apiPost, for sending a file. The browser sets the content type itself. */
export function apiPostForm<T>(path: string, form: FormData): Promise<T> {
  return request<T>(buildUrl(path), { method: "POST", body: form })
}

/** Like apiPost, for replacing something that exists. */
export function apiPut<T>(path: string, body: object): Promise<T> {
  return send<T>("PUT", path, body)
}

function send<T>(method: string, path: string, body?: object): Promise<T> {
  return request<T>(buildUrl(path), {
    method,
    ...(body && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  })
}
