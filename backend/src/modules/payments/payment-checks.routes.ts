import { Router } from "express"
import { z } from "zod"
import type { ClinicRole } from "../../../../shared/auth.js"
import type { RejectPaymentRequest } from "../../../../shared/payment-checks.js"
import { requireClinicRole } from "../clinics/clinic-members.js"
import {
  approvePayment,
  getPaymentChecks,
  getScreenshot,
  rejectPayment,
  undoReview,
} from "./payment-checks.service.js"

export const paymentCheckRoutes = Router()

const PATH = "/clinics/:clinicId/payment-proofs"
const ROLES: ClinicRole[] = ["RECEPTIONIST", "OWNER"]

const clinicSchema = z.object({ clinicId: z.uuid() })
const proofSchema = z.object({ clinicId: z.uuid(), proofId: z.uuid() })
const listSchema = z.object({ status: z.literal("pending") })
const rejectSchema: z.ZodType<RejectPaymentRequest> = z.object({
  reason: z.enum(["UTR_NOT_FOUND", "AMOUNT_DIFFERENT", "SCREENSHOT_UNCLEAR"]),
})

paymentCheckRoutes.get(PATH, async (req, res) => {
  const { clinicId } = clinicSchema.parse(req.params)
  await requireClinicRole(req, clinicId, ROLES)
  listSchema.parse(req.query)
  res.set("Cache-Control", "no-store").json(await getPaymentChecks(clinicId))
})

paymentCheckRoutes.get(`${PATH}/:proofId/screenshot`, async (req, res) => {
  const { clinicId, proofId } = proofSchema.parse(req.params)
  await requireClinicRole(req, clinicId, ROLES)
  const image = await getScreenshot(clinicId, proofId)
  // Private: no copy may stay on a shared computer at the desk.
  res.set({ "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" })
  res.type("image/webp").send(image)
})

paymentCheckRoutes.post(`${PATH}/:proofId/approve`, async (req, res) => {
  const { clinicId, proofId } = proofSchema.parse(req.params)
  const user = await requireClinicRole(req, clinicId, ROLES)
  await approvePayment(user.id, clinicId, proofId)
  res.status(204).end()
})

paymentCheckRoutes.post(`${PATH}/:proofId/reject`, async (req, res) => {
  const { clinicId, proofId } = proofSchema.parse(req.params)
  const user = await requireClinicRole(req, clinicId, ROLES)
  const { reason } = rejectSchema.parse(req.body)
  await rejectPayment(user.id, clinicId, proofId, reason)
  res.status(204).end()
})

paymentCheckRoutes.post(`${PATH}/:proofId/undo`, async (req, res) => {
  const { clinicId, proofId } = proofSchema.parse(req.params)
  await requireClinicRole(req, clinicId, ROLES)
  await undoReview(clinicId, proofId)
  res.status(204).end()
})
