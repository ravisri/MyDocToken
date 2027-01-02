import { Router } from "express"
import { z } from "zod"
import { requireUser } from "../auth/session.js"
import { getLiveQueue } from "./live-queue.service.js"

export const liveQueueRoutes = Router()

const bookingIdSchema = z.object({ bookingId: z.uuid() })

liveQueueRoutes.get("/bookings/:bookingId/queue", async (req, res) => {
  const user = await requireUser(req)
  const { bookingId } = bookingIdSchema.parse(req.params)
  res.set("Cache-Control", "no-store").json(await getLiveQueue(user.id, bookingId))
})
