import { and, eq, inArray } from "drizzle-orm"
import type { SavedVisit, SaveVisitRequest, VisitResponse } from "../../../../shared/visits.js"
import { db } from "../../db/client.js"
import { bookings, sessions, visits, type BookingRow } from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"
import { getIndiaNow } from "../../lib/india-time.js"
import { lockSessionOf } from "../bookings/bookings.service.js"
import type { SignedInDoctor } from "../clinics/clinic-members.js"
import { queueChanged } from "../queue/queue.service.js"
import { findPastVisits, toRecord } from "./past-visits.js"

const MAX_PAST_VISITS = 20

/** One visit, for the doctor of the session. */
export async function getVisit(
  clinicId: string,
  { doctorId }: SignedInDoctor,
  bookingId: string
): Promise<VisitResponse> {
  const [row] = await db
    .select({ booking: bookings, session: sessions, visit: visits })
    .from(bookings)
    .innerJoin(sessions, eq(sessions.id, bookings.sessionId))
    .leftJoin(visits, eq(visits.bookingId, bookings.id))
    .where(and(eq(bookings.id, bookingId), inArray(bookings.status, ["CONFIRMED", "COMPLETED"])))
  if (!row) throw new AppError(404, "NOT_FOUND", "This visit does not exist")
  const { booking, session, visit } = row
  checkDoctor(session.doctorId, doctorId)

  const pastVisits = await findPastVisits(clinicId, booking, {
    until: session.date,
    limit: MAX_PAST_VISITS,
  })
  return {
    patient: {
      bookingId: booking.id,
      token: booking.tokenNumber,
      name: booking.patientName,
      age: booking.patientAge,
      problems: booking.problems,
      note: booking.note,
    },
    queueStatus: booking.queueStatus,
    sessionId: session.id,
    date: session.date,
    record: toRecord(visit),
    savedAt: visit?.savedAt.toISOString() ?? null,
    canEdit: canEdit(booking, session.date),
    pastVisits: pastVisits.map(({ doctorId: seenBy, doctorName, ...past }) => ({
      ...past,
      doctorName: seenBy === doctorId ? null : doctorName,
    })),
    serverDate: getIndiaNow().date,
  }
}

/** Saves the record, or replaces it. */
export async function saveVisit(
  { userId, doctorId }: SignedInDoctor,
  bookingId: string,
  record: SaveVisitRequest
): Promise<SavedVisit> {
  return db.transaction(async (tx) => {
    const { booking, session } = await lockSessionOf(tx, bookingId)
    checkDoctor(session.doctorId, doctorId)
    if (!canEdit(booking, session.date)) throw queueChanged()

    const saved = { ...record, savedAt: new Date(), savedBy: userId }
    await tx
      .insert(visits)
      .values({ bookingId, ...saved })
      .onConflictDoUpdate({ target: visits.bookingId, set: saved })
    return { savedAt: saved.savedAt.toISOString() }
  })
}

/** Until the day is over, also after the visit: the doctor may have called the next one too early. */
function canEdit({ status, queueStatus }: BookingRow, date: string): boolean {
  const isCalled =
    status === "COMPLETED" || (status === "CONFIRMED" && queueStatus === "WITH_DOCTOR")
  return isCalled && date === getIndiaNow().date
}

function checkDoctor(sessionDoctorId: string, doctorId: string): void {
  if (sessionDoctorId !== doctorId) {
    throw new AppError(403, "FORBIDDEN", "This is not your patient")
  }
}
