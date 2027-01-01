import { Router } from "express"
import type { FamilyResponse } from "../../../../shared/family.js"
import { requireUser } from "../auth/session.js"
import { listFamily } from "./family.service.js"

export const familyRoutes = Router()

familyRoutes.get("/me/family", async (req, res) => {
  const user = await requireUser(req)
  const body: FamilyResponse = { members: await listFamily(user) }
  res.json(body)
})
