import cookieParser from "cookie-parser"
import cors from "cors"
import express from "express"
import { env } from "./config/env.js"
import { errorHandler, notFound } from "./middleware/errors.js"
import { adminClinicRoutes } from "./modules/admin/admin-clinics.routes.js"
import { authRoutes } from "./modules/auth/auth.routes.js"
import { bookingRoutes } from "./modules/bookings/bookings.routes.js"
import { clinicBookingRoutes } from "./modules/clinic-bookings/clinic-bookings.routes.js"
import { clinicDraftRoutes } from "./modules/clinic-drafts/clinic-drafts.routes.js"
import { doctorQueueRoutes } from "./modules/doctor-queue/doctor-queue.routes.js"
import { doctorRoutes } from "./modules/doctors/doctors.routes.js"
import { familyRoutes } from "./modules/family/family.routes.js"
import { healthRoutes } from "./modules/health/health.routes.js"
import { liveQueueRoutes } from "./modules/live-queue/live-queue.routes.js"
import { paymentCheckRoutes } from "./modules/payments/payment-checks.routes.js"
import { paymentRoutes } from "./modules/payments/payments.routes.js"
import { queueRoutes } from "./modules/queue/queue.routes.js"
import { visitRoutes } from "./modules/visits/visits.routes.js"
import { walkInRoutes } from "./modules/walk-ins/walk-ins.routes.js"

export const app = express()

app.disable("x-powered-by")

// Needed only when the browser calls this API from another site.
if (env.CORS_ORIGINS.length > 0) {
  app.use(
    cors({
      origin: env.CORS_ORIGINS,
      credentials: true,
      // Browsers remember the permission check for up to a day instead of repeating it.
      maxAge: 86_400,
    })
  )
}

app.use(express.json())
app.use(cookieParser())

app.use("/api/v1", healthRoutes)
app.use("/api/v1", authRoutes)
app.use("/api/v1", doctorRoutes)
app.use("/api/v1", bookingRoutes)
app.use("/api/v1", liveQueueRoutes)
app.use("/api/v1", paymentRoutes)
app.use("/api/v1", paymentCheckRoutes)
app.use("/api/v1", queueRoutes)
app.use("/api/v1", doctorQueueRoutes)
app.use("/api/v1", visitRoutes)
app.use("/api/v1", walkInRoutes)
app.use("/api/v1", clinicBookingRoutes)
app.use("/api/v1", familyRoutes)
app.use("/api/v1", clinicDraftRoutes)
app.use("/api/v1", adminClinicRoutes)

// Keep these two last: Express runs them only when nothing above answered.
app.use(notFound)
app.use(errorHandler)
