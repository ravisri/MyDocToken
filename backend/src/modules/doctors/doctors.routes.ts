import { Router } from "express"
import { z } from "zod"
import type { AreaListResponse } from "../../../../shared/doctors.js"
import { specializationEnum } from "../../db/schema.js"
import { requireUser } from "../auth/session.js"
import { DAYS_AHEAD } from "../bookings/seats.js"
import {
  getDoctorAvailability,
  getDoctorProfile,
  listDoctorFeedback,
} from "./doctor-profile.service.js"
import { listAreas, listDoctors } from "./doctors.service.js"

export const doctorRoutes = Router()

// Query values arrive as text. An empty one is an error, because Number("") would be 0.
const numberText = z.string().trim().min(1).transform(Number)

const doctorListSchema = z
  .object({
    area: z.string().trim().min(1).max(100).optional(),
    lat: numberText.pipe(z.number().min(-90).max(90)).optional(),
    lng: numberText.pipe(z.number().min(-180).max(180)).optional(),
    spec: z.enum(specializationEnum.enumValues).optional(),
    today: z.literal("1").optional(),
    sort: z.enum(["nearest", "fee", "tokens"]).default("nearest"),
    page: numberText.pipe(z.number().int().min(1).max(1000)).default(1),
    limit: numberText.pipe(z.number().int().min(1).max(50)).default(20),
  })
  .refine(({ lat, lng }) => (lat === undefined) === (lng === undefined), {
    path: ["lat"],
    error: "Send lat and lng together",
  })

const doctorIdSchema = z.object({ doctorId: z.uuid() })

const availabilitySchema = z.object({
  from: z.iso.date().optional(),
  days: numberText.pipe(z.number().int().min(1).max(31)).default(DAYS_AHEAD + 1),
})

const feedbackSchema = z.object({
  page: numberText.pipe(z.number().int().min(1).max(1000)).default(1),
  limit: numberText.pipe(z.number().int().min(1).max(50)).default(10),
})

doctorRoutes.get("/areas", async (req, res) => {
  await requireUser(req)
  const body: AreaListResponse = { areas: await listAreas() }
  res.json(body)
})

doctorRoutes.get("/doctors", async (req, res) => {
  await requireUser(req)
  const { area, lat, lng, spec, today, sort, page, limit } = doctorListSchema.parse(req.query)

  const location = lat !== undefined && lng !== undefined ? { lat, lng } : undefined
  res.json(
    await listDoctors({
      area,
      location,
      specialization: spec,
      onlyToday: today === "1",
      sort,
      page,
      limit,
    })
  )
})

doctorRoutes.get("/doctors/:doctorId", async (req, res) => {
  await requireUser(req)
  const { doctorId } = doctorIdSchema.parse(req.params)
  res.json(await getDoctorProfile(doctorId))
})

doctorRoutes.get("/doctors/:doctorId/availability", async (req, res) => {
  const user = await requireUser(req)
  const { doctorId } = doctorIdSchema.parse(req.params)
  res.json(await getDoctorAvailability(user.id, doctorId, availabilitySchema.parse(req.query)))
})

doctorRoutes.get("/doctors/:doctorId/feedback", async (req, res) => {
  await requireUser(req)
  const { doctorId } = doctorIdSchema.parse(req.params)
  res.json(await listDoctorFeedback(doctorId, feedbackSchema.parse(req.query)))
})
