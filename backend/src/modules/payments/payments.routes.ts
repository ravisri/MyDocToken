import { Router } from "express"
import multer from "multer"
import { z } from "zod"
import { SCREENSHOT_MAX_MB, UTR_LENGTH } from "../../../../shared/bookings.js"
import { AppError } from "../../lib/app-error.js"
import { requireUser } from "../auth/session.js"
import { getBooking } from "../bookings/bookings.service.js"
import { checkCanSendProof, savePaymentProof } from "./payment-proof.service.js"

export const paymentRoutes = Router()

const bookingIdSchema = z.object({ bookingId: z.uuid() })
const paymentProofSchema = z.object({ utr: z.string().regex(new RegExp(`^\\d{${UTR_LENGTH}}$`)) })

/** Keeps the file in memory: it is converted at once and never needed on disk. */
const readScreenshot = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: SCREENSHOT_MAX_MB * 1024 * 1024, files: 1, fields: 1, fieldSize: 100 },
}).single("screenshot")

paymentRoutes.post(
  "/bookings/:bookingId/payment-proof",
  async (req, _res, next) => {
    const user = await requireUser(req)
    const { bookingId } = bookingIdSchema.parse(req.params)
    await checkCanSendProof(user.id, bookingId)
    next()
  },
  readScreenshot,
  async (req, res) => {
    const user = await requireUser(req)
    const { bookingId } = bookingIdSchema.parse(req.params)
    const { utr } = paymentProofSchema.parse(req.body)
    if (!req.file) throw new AppError(422, "IMAGE_NOT_VALID", "The picture is missing")
    await savePaymentProof(user.id, bookingId, { utr, screenshot: req.file.buffer })
    res.json(await getBooking(user.id, bookingId))
  }
)
