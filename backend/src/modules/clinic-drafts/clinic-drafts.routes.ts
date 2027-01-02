import { Router } from "express"
import { z } from "zod"
import {
  CLINIC_DRAFT_LIMITS as LIMITS,
  removeDoctorTitle,
  type ClinicDraftResponse,
} from "../../../../shared/clinic-draft.js"
import { requireUser } from "../auth/session.js"
import { getClinicDraft, saveClinicDraft } from "./clinic-drafts.service.js"

export const clinicDraftRoutes = Router()

const requiredText = (max: number) => z.string().trim().min(1).max(max)

const draftSchema = z.object({
  name: requiredText(LIMITS.name),
  isOwnerDoctor: z.boolean(),
  doctorName: z.string().transform(removeDoctorTitle).pipe(requiredText(LIMITS.doctorName)),
  address: requiredText(LIMITS.address),
  area: requiredText(LIMITS.area),
  city: requiredText(LIMITS.city),
  location: z
    .object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
    })
    .nullable(),
})

// The address has no ID: everyone reaches only their own draft.
clinicDraftRoutes.get("/me/clinic-draft", async (req, res) => {
  const user = await requireUser(req)
  const body: ClinicDraftResponse = { draft: await getClinicDraft(user.id) }
  res.set("Cache-Control", "no-store").json(body)
})

clinicDraftRoutes.put("/me/clinic-draft", async (req, res) => {
  const user = await requireUser(req)
  const draft = draftSchema.parse(req.body)
  const body: ClinicDraftResponse = { draft: await saveClinicDraft(user.id, draft) }
  res.set("Cache-Control", "no-store").json(body)
})
