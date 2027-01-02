import { Router } from "express"
import { z } from "zod"
import type { ClinicRole } from "../../../../shared/auth.js"
import type { QueueAction } from "../../../../shared/queue.js"
import { requireClinicRole } from "../clinics/clinic-members.js"
import { changeQueue, getClinicQueue, undoQueueChange } from "./queue.service.js"

export const queueRoutes = Router()

const BOOKING_PATH = "/clinics/:clinicId/bookings/:bookingId"
const ROLES: ClinicRole[] = ["RECEPTIONIST", "OWNER"]
const ACTIONS: QueueAction[] = ["check-in", "no-show", "return"]

const clinicSchema = z.object({ clinicId: z.uuid() })
const bookingSchema = z.object({ clinicId: z.uuid(), bookingId: z.uuid() })
const queueSchema = z.object({ sessionId: z.uuid().optional() })

queueRoutes.get("/clinics/:clinicId/queue", async (req, res) => {
  const { clinicId } = clinicSchema.parse(req.params)
  await requireClinicRole(req, clinicId, ROLES)
  const { sessionId } = queueSchema.parse(req.query)
  res.set("Cache-Control", "no-store").json(await getClinicQueue(clinicId, sessionId))
})

for (const action of ACTIONS) {
  queueRoutes.post(`${BOOKING_PATH}/${action}`, async (req, res) => {
    const { clinicId, bookingId } = bookingSchema.parse(req.params)
    const user = await requireClinicRole(req, clinicId, ROLES)
    await changeQueue(user.id, clinicId, bookingId, action)
    res.status(204).end()
  })
}

queueRoutes.post(`${BOOKING_PATH}/undo-queue`, async (req, res) => {
  const { clinicId, bookingId } = bookingSchema.parse(req.params)
  await requireClinicRole(req, clinicId, ROLES)
  await undoQueueChange(clinicId, bookingId)
  res.status(204).end()
})
