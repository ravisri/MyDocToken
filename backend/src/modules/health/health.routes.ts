import { Router } from "express"
import type { LiveResponse } from "../../../../shared/health.js"
import { getHealth } from "./health.service.js"

export const healthRoutes = Router()

// For the host's repeated checks. It skips the database, so a free database can sleep.
healthRoutes.get("/health/live", (_req, res) => {
  const body: LiveResponse = { status: "ok" }
  res.json(body)
})

// For people checking a new setup: is the database connected too?
healthRoutes.get("/health", async (_req, res) => {
  res.json(await getHealth())
})
