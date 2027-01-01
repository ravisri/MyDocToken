import { Router } from "express"
import { z } from "zod"
import { requireUser } from "../auth/session.js"
import { createBooking, getBooking } from "./bookings.service.js"

export const bookingRoutes = Router()

const createBookingSchema = z.object({ sessionId: z.uuid() })
const bookingIdSchema = z.object({ bookingId: z.uuid() })

bookingRoutes.post("/bookings", async (req, res) => {
  const user = await requireUser(req)
  const { sessionId } = createBookingSchema.parse(req.body)
  const bookingId = await createBooking(user.id, sessionId)
  res.status(201).json(await getBooking(user.id, bookingId))
})

bookingRoutes.get("/bookings/:bookingId", async (req, res) => {
  const user = await requireUser(req)
  const { bookingId } = bookingIdSchema.parse(req.params)
  res.json(await getBooking(user.id, bookingId))
})
