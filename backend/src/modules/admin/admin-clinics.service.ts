import { and, asc, isNotNull, isNull, or } from "drizzle-orm"
import type { AdminClinic, AdminClinicListResponse } from "../../../../shared/admin-clinics.js"
import { db } from "../../db/client.js"
import { clinicDrafts, clinics, doctors } from "../../db/schema.js"
import { getIndiaNow } from "../../lib/india-time.js"
import { getDraftStatus, withTitle } from "./clinic-review.service.js"

type ClinicDoctor = AdminClinic["doctors"][number]

/** A2. Every clinic our admin may see, in the order of the page. */
export async function listClinicsForAdmin(): Promise<AdminClinicListResponse> {
  const [drafts, verified] = await Promise.all([findDrafts(), findVerifiedClinics()])
  return {
    clinics: [
      ...drafts.filter(({ status }) => status === "TO_CHECK"),
      ...drafts.filter(({ status }) => status === "BLOCKED"),
      ...drafts.filter(({ status }) => status === "DRAFT"),
      ...verified,
    ],
    serverDate: getIndiaNow().date,
  }
}

/** Sent, sent back or blocked. Never one that its owner has not sent. */
async function findDrafts(): Promise<AdminClinic[]> {
  const rows = await db
    .select({
      id: clinicDrafts.userId,
      name: clinicDrafts.name,
      area: clinicDrafts.area,
      city: clinicDrafts.city,
      doctorName: clinicDrafts.doctorName,
      specialization: clinicDrafts.specialization,
      sentAt: clinicDrafts.sentAt,
      sentBackAt: clinicDrafts.sentBackAt,
      sentBackReason: clinicDrafts.sentBackReason,
      blockedAt: clinicDrafts.blockedAt,
      clinicId: clinicDrafts.clinicId,
    })
    .from(clinicDrafts)
    .where(
      and(
        // A verified one is in clinics.
        isNull(clinicDrafts.clinicId),
        or(
          isNotNull(clinicDrafts.sentAt),
          isNotNull(clinicDrafts.sentBackReason),
          isNotNull(clinicDrafts.blockedAt)
        )
      )
    )
    .orderBy(
      asc(clinicDrafts.sentAt),
      asc(clinicDrafts.blockedAt),
      asc(clinicDrafts.sentBackAt),
      asc(clinicDrafts.userId)
    )
  return rows.flatMap(({ id, name, area, city, doctorName, specialization, ...draft }) => {
    const status = getDraftStatus(draft)
    if (!status) return []
    const since = draft.sentAt ?? draft.blockedAt ?? draft.sentBackAt
    const doctor = { name: withTitle(doctorName), specialization }
    return [{ id, name, area, city, doctors: [doctor], status, since: since?.toISOString() ?? null }]
  })
}

async function findVerifiedClinics(): Promise<AdminClinic[]> {
  const [rows, doctorRows] = await Promise.all([
    db
      .select({
        id: clinics.id,
        name: clinics.name,
        area: clinics.area,
        city: clinics.city,
        verifiedAt: clinics.verifiedAt,
      })
      .from(clinics)
      .where(isNotNull(clinics.verifiedAt))
      .orderBy(asc(clinics.verifiedAt), asc(clinics.name), asc(clinics.id)),
    db
      .select({
        clinicId: doctors.clinicId,
        name: doctors.name,
        specialization: doctors.specialization,
      })
      .from(doctors)
      .orderBy(asc(doctors.name), asc(doctors.id)),
  ])

  const doctorsByClinic = new Map<string, ClinicDoctor[]>()
  for (const { clinicId, ...doctor } of doctorRows) {
    const list = doctorsByClinic.get(clinicId) ?? []
    list.push(doctor)
    doctorsByClinic.set(clinicId, list)
  }
  return rows.map(({ verifiedAt, ...clinic }) => ({
    ...clinic,
    doctors: doctorsByClinic.get(clinic.id) ?? [],
    status: "VERIFIED",
    since: verifiedAt?.toISOString() ?? null,
  }))
}
