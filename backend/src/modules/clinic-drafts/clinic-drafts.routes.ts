import { Router, type Response } from "express"
import multer from "multer"
import { z } from "zod"
import { CLINIC_DRAFT_LIMITS as LIMITS, removeDoctorTitle } from "../../../../shared/clinic-draft.js"
import {
  CERTIFICATE_MAX_MB,
  CERTIFICATE_NAME_MAX,
  CLINIC_PROFILE_LIMITS as PROFILE_LIMITS,
  FIRST_CLINIC_TIME,
  LAST_CLINIC_TIME,
} from "../../../../shared/clinic-profile.js"
import { medicalCouncilEnum, paymentModeEnum, specializationEnum } from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"
import { requireUser } from "../auth/session.js"
import { toCertificateFile } from "./certificate-file.js"
import {
  checkHasDraft,
  getClinicDraft,
  saveCertificate,
  saveClinicDraft,
  saveClinicProfile,
  sendClinicDraft,
} from "./clinic-drafts.service.js"

export const clinicDraftRoutes = Router()

const requiredText = (max: number) => z.string().trim().min(1).max(max)

const locationSchema = z
  .object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
  })
  .nullable()

const draftSchema = z.object({
  name: requiredText(LIMITS.name),
  isOwnerDoctor: z.boolean(),
  doctorName: z.string().transform(removeDoctorTitle).pipe(requiredText(LIMITS.doctorName)),
  address: requiredText(LIMITS.address),
  area: requiredText(LIMITS.area),
  city: requiredText(LIMITS.city),
  location: locationSchema,
})

const clinicTime = z
  .string()
  .regex(/^\d{2}:(00|30)$/)
  .refine((time) => time >= FIRST_CLINIC_TIME && time <= LAST_CLINIC_TIME, "Not a clinic time")

const sessionSchema = z.object({
  isOpen: z.boolean(),
  start: clinicTime,
  end: clinicTime,
  tokens: z.int().min(0).max(PROFILE_LIMITS.tokens).nullable(),
})

// Empty and unfinished values are fine here: findProfileProblems() checks them before sending.
const profileSchema = z.object({
  profile: z.object({
    registrationNumber: z.string().trim().max(PROFILE_LIMITS.registrationNumber),
    medicalCouncil: z.enum(medicalCouncilEnum.enumValues),
    specialization: z.enum(specializationEnum.enumValues).nullable(),
    phone: z.string().regex(/^\d{0,10}$/),
    weekdays: z
      .array(z.int().min(0).max(6))
      .max(7)
      .transform((days) => [...new Set(days)].sort()),
    morning: sessionSchema,
    evening: sessionSchema,
    fee: z.int().min(0).max(PROFILE_LIMITS.fee).nullable(),
    paymentMode: z.enum(paymentModeEnum.enumValues),
    upiId: z.string().trim().max(PROFILE_LIMITS.upiId),
  }),
  location: locationSchema,
})

// In its own field: a form does not send the Telugu letters of a file's own name correctly.
const certificateSchema = z.object({ name: requiredText(CERTIFICATE_NAME_MAX) })

/** Keeps the file in memory: it goes into the database and is never needed on disk. */
const readCertificate = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: CERTIFICATE_MAX_MB * 1024 * 1024, files: 1, fields: 1, fieldSize: 2000 },
}).single("certificate")

/** Every change answers with the whole draft, so the page always shows what is saved. */
async function sendDraft(res: Response, userId: string) {
  res.set("Cache-Control", "no-store").json(await getClinicDraft(userId))
}

// The address has no ID: everyone reaches only their own draft.
clinicDraftRoutes.get("/me/clinic-draft", async (req, res) => {
  const user = await requireUser(req)
  await sendDraft(res, user.id)
})

clinicDraftRoutes.put("/me/clinic-draft", async (req, res) => {
  const user = await requireUser(req)
  await saveClinicDraft(user.id, draftSchema.parse(req.body))
  await sendDraft(res, user.id)
})

clinicDraftRoutes.put("/me/clinic-draft/profile", async (req, res) => {
  const user = await requireUser(req)
  await saveClinicProfile(user.id, profileSchema.parse(req.body))
  await sendDraft(res, user.id)
})

clinicDraftRoutes.post("/me/clinic-draft/send", async (req, res) => {
  const user = await requireUser(req)
  await sendClinicDraft(user.id, profileSchema.parse(req.body))
  await sendDraft(res, user.id)
})

clinicDraftRoutes.post(
  "/me/clinic-draft/certificate",
  async (req, _res, next) => {
    const user = await requireUser(req)
    await checkHasDraft(user.id)
    next()
  },
  readCertificate,
  async (req, res) => {
    const user = await requireUser(req)
    const { name } = certificateSchema.parse(req.body)
    if (!req.file) throw new AppError(422, "IMAGE_NOT_VALID", "The certificate is missing")
    await saveCertificate(user.id, await toCertificateFile(name, req.file.buffer))
    await sendDraft(res, user.id)
  }
)
