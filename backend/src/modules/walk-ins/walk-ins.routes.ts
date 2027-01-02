import { Router } from "express"
import { z } from "zod"
import type { ClinicRole } from "../../../../shared/auth.js"
import { patientFields } from "../../lib/patient-fields.js"
import { requireClinicRole } from "../clinics/clinic-members.js"
import { addWalkIn, getKnownPatients, getWalkInSessions, undoWalkIn } from "./walk-ins.service.js"

export const walkInRoutes = Router()

const ROLES: ClinicRole[] = ["RECEPTIONIST", "OWNER"]

const clinicSchema = z.object({ clinicId: z.uuid() })
const walkInSchema = z.object({ clinicId: z.uuid(), bookingId: z.uuid() })
const patientsSchema = z.object({ phone: patientFields.phone })
const addWalkInSchema = z.object({
  sessionId: z.uuid(),
  ...patientFields,
  payment: z.enum(["CASH", "UPI", "LATER"]),
})

walkInRoutes.get("/clinics/:clinicId/walk-ins/sessions", async (req, res) => {
  const { clinicId } = clinicSchema.parse(req.params)
  await requireClinicRole(req, clinicId, ROLES)
  res.set("Cache-Control", "no-store").json(await getWalkInSessions(clinicId))
})

walkInRoutes.get("/clinics/:clinicId/patients", async (req, res) => {
  const { clinicId } = clinicSchema.parse(req.params)
  await requireClinicRole(req, clinicId, ROLES)
  const { phone } = patientsSchema.parse(req.query)
  res.set("Cache-Control", "no-store").json(await getKnownPatients(clinicId, phone))
})

walkInRoutes.post("/clinics/:clinicId/walk-ins", async (req, res) => {
  const { clinicId } = clinicSchema.parse(req.params)
  const user = await requireClinicRole(req, clinicId, ROLES)
  const request = addWalkInSchema.parse(req.body)
  res.status(201).json(await addWalkIn(user.id, clinicId, request))
})

walkInRoutes.post("/clinics/:clinicId/walk-ins/:bookingId/undo", async (req, res) => {
  const { clinicId, bookingId } = walkInSchema.parse(req.params)
  const user = await requireClinicRole(req, clinicId, ROLES)
  await undoWalkIn(user.id, clinicId, bookingId)
  res.status(204).end()
})
