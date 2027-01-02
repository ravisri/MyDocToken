import { Router } from "express"
import { listClinicsForAdmin } from "./admin-clinics.service.js"
import { requireAdmin } from "./require-admin.js"

export const adminClinicRoutes = Router()

adminClinicRoutes.get("/admin/clinics", async (req, res) => {
  await requireAdmin(req)
  res.set("Cache-Control", "no-store").json(await listClinicsForAdmin())
})
