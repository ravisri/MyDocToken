import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"
import { env } from "../config/env.js"
import * as schema from "./schema.js"

// Works with any PostgreSQL provider. SSL options belong in DATABASE_URL (see docs/deployment.md).
const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: env.DATABASE_POOL_MAX,
  connectionTimeoutMillis: 10_000,
  // Opening a secure connection is slow, so keep idle ones for a minute.
  idleTimeoutMillis: 60_000,
  keepAlive: true,
})

// The provider may close idle connections. Without this handler, that would crash the server.
pool.on("error", (error) => {
  console.error("Idle database connection closed:", error.message)
})

export const db = drizzle(pool, { schema })

/** Waits for running queries, then closes every connection. */
export function closeDatabase(): Promise<void> {
  return pool.end()
}
