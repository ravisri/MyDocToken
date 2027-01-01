import { Router } from "express"
import { z } from "zod"
import { problemEnum, relationEnum } from "../../db/schema.js"
import { requireUser } from "../auth/session.js"
import {
  createBooking,
  extendHold,
  getBooking,
  getUpcomingBookings,
  savePatient,
} from "./bookings.service.js"

export const bookingRoutes = Router()

const createBookingSchema = z.object({ sessionId: z.uuid() })
// P11 adds the past bookings.
const bookingListSchema = z.object({ tab: z.literal("upcoming") })
const bookingIdSchema = z.object({ bookingId: z.uuid() })
const savePatientSchema = z.object({
  familyMemberId: z.uuid().nullable(),
  relation: z.enum(relationEnum.enumValues).nullable(),
  name: z.string().trim().min(1).max(80),
  age: z.int().min(0).max(120),
  // Indian mobile number, without +91
  phone: z.string().regex(/^[6-9]\d{9}$/),
  problems: z.array(z.enum(problemEnum.enumValues)).max(problemEnum.enumValues.length),
  note: z.string().trim().max(500),
})

bookingRoutes.post("/bookings", async (req, res) => {
  const user = await requireUser(req)
  const { sessionId } = createBookingSchema.parse(req.body)
  const bookingId = await createBooking(user.id, sessionId)
  res.status(201).json(await getBooking(user.id, bookingId))
})

bookingRoutes.get("/bookings", async (req, res) => {
  const user = await requireUser(req)
  bookingListSchema.parse(req.query)
  res.json({ bookings: await getUpcomingBookings(user.id) })
})

bookingRoutes.get("/bookings/:bookingId", async (req, res) => {
  const user = await requireUser(req)
  const { bookingId } = bookingIdSchema.parse(req.params)
  res.json(await getBooking(user.id, bookingId))
})

bookingRoutes.put("/bookings/:bookingId/patient", async (req, res) => {
  const user = await requireUser(req)
  const { bookingId } = bookingIdSchema.parse(req.params)
  await savePatient(user.id, bookingId, savePatientSchema.parse(req.body))
  res.json(await getBooking(user.id, bookingId))
})

bookingRoutes.post("/bookings/:bookingId/extend", async (req, res) => {
  const user = await requireUser(req)
  const { bookingId } = bookingIdSchema.parse(req.params)
  await extendHold(user.id, bookingId)
  res.json(await getBooking(user.id, bookingId))
})
