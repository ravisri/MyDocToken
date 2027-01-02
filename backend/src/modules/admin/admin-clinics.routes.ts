import { Router } from "express"
import { z } from "zod"
import { blockReasons, sentBackReasons } from "../../../../shared/clinic-review.js"
import { listClinicsForAdmin } from "./admin-clinics.service.js"
import {
  blockClinic,
  checkClinicAgain,
  getCertificate,
  getClinicReview,
  sendBackClinic,
  undoDecision,
  verifyClinic,
} from "./clinic-review.service.js"
import { requireAdmin } from "./require-admin.js"

export const adminClinicRoutes = Router()

const PATH = "/admin/clinics/:clinicId"

const clinicSchema = z.object({ clinicId: z.uuid() })
// The version that the admin saw. A newer one must be checked again.
const sentAt = z.iso.datetime().transform((text) => new Date(text))
const verifySchema = z.object({ sentAt })
const sendBackSchema = z.object({ sentAt, reason: z.enum(sentBackReasons) })
const blockSchema = z.object({ sentAt, reason: z.enum(blockReasons) })

adminClinicRoutes.get("/admin/clinics", async (req, res) => {
  await requireAdmin(req)
  res.set("Cache-Control", "no-store").json(await listClinicsForAdmin())
})

adminClinicRoutes.get(PATH, async (req, res) => {
  await requireAdmin(req)
  const { clinicId } = clinicSchema.parse(req.params)
  res.set("Cache-Control", "no-store").json(await getClinicReview(clinicId))
})

adminClinicRoutes.get(`${PATH}/certificate`, async (req, res) => {
  await requireAdmin(req)
  const { clinicId } = clinicSchema.parse(req.params)
  const { type, data } = await getCertificate(clinicId)
  // Private: no copy may stay on a shared computer.
  res.set({ "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" })
  res.type(type).send(data)
})

adminClinicRoutes.post(`${PATH}/verify`, async (req, res) => {
  const admin = await requireAdmin(req)
  const { clinicId } = clinicSchema.parse(req.params)
  const request = verifySchema.parse(req.body)
  await verifyClinic(admin.id, clinicId, request.sentAt)
  res.status(204).end()
})

adminClinicRoutes.post(`${PATH}/send-back`, async (req, res) => {
  const admin = await requireAdmin(req)
  const { clinicId } = clinicSchema.parse(req.params)
  const request = sendBackSchema.parse(req.body)
  await sendBackClinic(admin.id, clinicId, request.sentAt, request.reason)
  res.status(204).end()
})

adminClinicRoutes.post(`${PATH}/block`, async (req, res) => {
  const admin = await requireAdmin(req)
  const { clinicId } = clinicSchema.parse(req.params)
  const request = blockSchema.parse(req.body)
  await blockClinic(admin.id, clinicId, request.sentAt, request.reason)
  res.status(204).end()
})

adminClinicRoutes.post(`${PATH}/undo`, async (req, res) => {
  const admin = await requireAdmin(req)
  const { clinicId } = clinicSchema.parse(req.params)
  await undoDecision(admin.id, clinicId)
  res.status(204).end()
})

adminClinicRoutes.post(`${PATH}/check-again`, async (req, res) => {
  const admin = await requireAdmin(req)
  const { clinicId } = clinicSchema.parse(req.params)
  await checkClinicAgain(admin.id, clinicId)
  res.status(204).end()
})
