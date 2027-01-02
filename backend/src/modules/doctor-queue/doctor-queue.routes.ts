import { Router } from "express"
import { z } from "zod"
import type { CallAction } from "../../../../shared/doctor-queue.js"
import { requireDoctor } from "../clinics/clinic-members.js"
import { changeCurrentPatient, getDoctorQueue, undoCall } from "./doctor-queue.service.js"

export const doctorQueueRoutes = Router()

const SESSION_PATH = "/clinics/:clinicId/sessions/:sessionId"

const clinicSchema = z.object({ clinicId: z.uuid() })
const sessionSchema = z.object({ clinicId: z.uuid(), sessionId: z.uuid() })
const queueSchema = z.object({ sessionId: z.uuid().optional() })
const undoSchema = z.object({ id: z.uuid() })

const someone = z.uuid()
const maybeSomeone = z.uuid().nullable()
/** Who must be there for each action. See CallRequest. */
const callSchemas = {
  next: z.object({ currentId: maybeSomeone, callId: someone }),
  complete: z.object({ currentId: someone, callId: z.null() }),
  skip: z.object({ currentId: someone, callId: maybeSomeone }),
  emergency: z.object({ currentId: maybeSomeone, callId: maybeSomeone }),
} satisfies Record<CallAction, z.ZodType>

doctorQueueRoutes.get("/clinics/:clinicId/doctor-queue", async (req, res) => {
  const { clinicId } = clinicSchema.parse(req.params)
  const { doctorId } = await requireDoctor(req, clinicId)
  const { sessionId } = queueSchema.parse(req.query)
  res.set("Cache-Control", "no-store").json(await getDoctorQueue(clinicId, doctorId, sessionId))
})

for (const action of Object.keys(callSchemas) as CallAction[]) {
  doctorQueueRoutes.post(`${SESSION_PATH}/${action}`, async (req, res) => {
    const { clinicId, sessionId } = sessionSchema.parse(req.params)
    const doctor = await requireDoctor(req, clinicId)
    const request = callSchemas[action].parse(req.body)
    res.json(await changeCurrentPatient(doctor, sessionId, action, request))
  })
}

doctorQueueRoutes.post(`${SESSION_PATH}/undo-call`, async (req, res) => {
  const { clinicId, sessionId } = sessionSchema.parse(req.params)
  const doctor = await requireDoctor(req, clinicId)
  const { id } = undoSchema.parse(req.body)
  await undoCall(doctor, sessionId, id)
  res.status(204).end()
})

