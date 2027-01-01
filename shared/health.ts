/** GET /health */
export type HealthResponse = {
  status: "ok"
  database: "connected"
  serverNow: string
}

/** GET /health/live: the server is running. Says nothing about the database. */
export type LiveResponse = {
  status: "ok"
}
