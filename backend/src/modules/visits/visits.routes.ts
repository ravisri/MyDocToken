import { Router } from "express"
import { z } from "zod"
import { VISIT_LIMITS } from "../../../../shared/visits.js"
import { requireDoctor } from "../clinics/clinic-members.js"
import { getVisit, saveVisit } from "./visits.service.js"

export const visitRoutes = Router()

const VISIT_PATH = "/clinics/:clinicId/visits/:bookingId"

const visitSchema = z.object({ clinicId: z.uuid(), bookingId: z.uuid() })

const { weightKg, bpUpper, bpLower, notes } = VISIT_LIMITS
const recordSchema = z
  .object({
    weightKg: z.number().min(weightKg.min).max(weightKg.max).nullable(),
    bpUpper: z.int().min(bpUpper.min).max(bpUpper.max).nullable(),
    bpLower: z.int().min(bpLower.min).max(bpLower.max).nullable(),
    notes: z
      .string()
      .trim()
      .max(notes)
      .nullable()
      .transform((text) => text || null),
  })
  .refine((record) => (record.bpUpper === null) === (record.bpLower === null), {
    path: ["bpUpper"],
    error: "Both BP numbers are needed",
  })
  .refine(
    (record) =>
      record.bpUpper === null || record.bpLower === null || record.bpUpper > record.bpLower,
    { path: ["bpUpper"], error: "The upper number must be higher" }
  )
  .refine((record) => Object.values(record).some((value) => value !== null), {
    path: ["notes"],
    error: "The record is empty",
  })

visitRoutes.get(VISIT_PATH, async (req, res) => {
  const { clinicId, bookingId } = visitSchema.parse(req.params)
  const doctor = await requireDoctor(req, clinicId)
  res.set("Cache-Control", "no-store").json(await getVisit(clinicId, doctor, bookingId))
})

visitRoutes.put(VISIT_PATH, async (req, res) => {
  const { clinicId, bookingId } = visitSchema.parse(req.params)
  const doctor = await requireDoctor(req, clinicId)
  res.json(await saveVisit(doctor, bookingId, recordSchema.parse(req.body)))
})
