import { Router } from "express"
import { z } from "zod"
import type { ClinicRole } from "../../../../shared/auth.js"
import { patientFields } from "../../lib/patient-fields.js"
import { requireClinicRole } from "../clinics/clinic-members.js"
import {
  cancelBooking,
  editPatient,
  getClinicBooking,
  markPaid,
  moveClinicBooking,
  undoBookingChange,
} from "./clinic-bookings.service.js"

export const clinicBookingRoutes = Router()

const BOOKING_PATH = "/clinics/:clinicId/bookings/:bookingId"
const ROLES: ClinicRole[] = ["RECEPTIONIST", "OWNER"]

const bookingSchema = z.object({ clinicId: z.uuid(), bookingId: z.uuid() })
const markPaidSchema = z.object({ paidWith: z.enum(["CASH", "UPI"]) })
const patientSchema = z.object(patientFields)
const moveSchema = z.object({ sessionId: z.uuid() })
const undoSchema = z.object({ change: z.enum(["PAID", "CANCELLED"]) })

clinicBookingRoutes.get(BOOKING_PATH, async (req, res) => {
  const { clinicId, bookingId } = bookingSchema.parse(req.params)
  await requireClinicRole(req, clinicId, ROLES)
  res.set("Cache-Control", "no-store").json(await getClinicBooking(clinicId, bookingId))
})

clinicBookingRoutes.post(`${BOOKING_PATH}/mark-paid`, async (req, res) => {
  const { clinicId, bookingId } = bookingSchema.parse(req.params)
  const user = await requireClinicRole(req, clinicId, ROLES)
  const { paidWith } = markPaidSchema.parse(req.body)
  await markPaid(user.id, clinicId, bookingId, paidWith)
  res.status(204).end()
})

clinicBookingRoutes.put(`${BOOKING_PATH}/patient`, async (req, res) => {
  const { clinicId, bookingId } = bookingSchema.parse(req.params)
  const user = await requireClinicRole(req, clinicId, ROLES)
  await editPatient(user.id, clinicId, bookingId, patientSchema.parse(req.body))
  res.status(204).end()
})

clinicBookingRoutes.post(`${BOOKING_PATH}/cancel`, async (req, res) => {
  const { clinicId, bookingId } = bookingSchema.parse(req.params)
  const user = await requireClinicRole(req, clinicId, ROLES)
  await cancelBooking(user.id, clinicId, bookingId)
  res.status(204).end()
})

clinicBookingRoutes.post(`${BOOKING_PATH}/move`, async (req, res) => {
  const { clinicId, bookingId } = bookingSchema.parse(req.params)
  const user = await requireClinicRole(req, clinicId, ROLES)
  const { sessionId } = moveSchema.parse(req.body)
  res.json(await moveClinicBooking(user.id, clinicId, bookingId, sessionId))
})

clinicBookingRoutes.post(`${BOOKING_PATH}/undo`, async (req, res) => {
  const { clinicId, bookingId } = bookingSchema.parse(req.params)
  await requireClinicRole(req, clinicId, ROLES)
  const { change } = undoSchema.parse(req.body)
  await undoBookingChange(clinicId, bookingId, change)
  res.status(204).end()
})
