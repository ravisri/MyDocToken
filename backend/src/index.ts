import { app } from "./app.js"
import { env } from "./config/env.js"
import { closeDatabase } from "./db/client.js"
import { keepMakingSessions } from "./modules/schedules/make-sessions.js"

const SHUTDOWN_LIMIT_MS = 10_000

const server = app.listen(env.PORT, (error) => {
  if (error) {
    console.error("The server could not start:", error.message)
    process.exit(1)
  }
  console.log(`API ready on port ${env.PORT}, path /api/v1`)
})

const sessionMaker = keepMakingSessions()

let isStopping = false

/** Hosts send a stop signal on every deploy. Finish current requests before exiting. */
function shutDown(signal: string) {
  if (isStopping) return
  isStopping = true
  sessionMaker.stop()
  console.log(`${signal} received, finishing current requests`)

  setTimeout(() => {
    console.error("Requests took too long, stopping now")
    process.exit(1)
  }, SHUTDOWN_LIMIT_MS).unref()

  server.close(() => {
    closeDatabase()
      .then(() => process.exit(0))
      .catch((error: unknown) => {
        console.error("Could not close the database cleanly:", error)
        process.exit(1)
      })
  })
}

process.on("SIGTERM", shutDown)
process.on("SIGINT", shutDown)
