import { sql } from "drizzle-orm"
import type { HealthResponse } from "../../../../shared/health.js"
import { db } from "../../db/client.js"
import { AppError } from "../../lib/app-error.js"

export async function getHealth(): Promise<HealthResponse> {
  try {
    await db.execute(sql`select 1`)
  } catch (error) {
    console.error("Database check failed:", error)
    throw new AppError(503, "SERVICE_UNAVAILABLE", "The database is not reachable")
  }

  return {
    status: "ok",
    database: "connected",
    serverNow: new Date().toISOString(),
  }
}
