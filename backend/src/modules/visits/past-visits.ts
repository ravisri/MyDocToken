import { and, desc, eq, lte, ne, sql } from "drizzle-orm"
import type { PastVisit, VisitRecord } from "../../../../shared/visits.js"
import { db } from "../../db/client.js"
import {
  bookings,
  doctors,
  sessions,
  visits,
  type BookingRow,
  type VisitRow,
} from "../../db/schema.js"

type PastVisitRow = Omit<PastVisit, "doctorName"> & { doctorId: string; doctorName: string }

/**
 * Completed visits of the same person, with any doctor of the clinic. The latest first.
 * The same phone and name is the same person, as in same-patient.ts.
 */
export async function findPastVisits(
  clinicId: string,
  row: BookingRow,
  { until, limit }: { until?: string; limit: number }
): Promise<PastVisitRow[]> {
  if (row.patientName === null || row.patientPhone === null) return []
  const rows = await db
    .select({
      bookingId: bookings.id,
      date: sessions.date,
      doctorId: doctors.id,
      doctorName: doctors.name,
      visit: visits,
    })
    .from(bookings)
    .innerJoin(sessions, eq(sessions.id, bookings.sessionId))
    .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
    .leftJoin(visits, eq(visits.bookingId, bookings.id))
    .where(
      and(
        eq(doctors.clinicId, clinicId),
        eq(bookings.status, "COMPLETED"),
        eq(bookings.patientPhone, row.patientPhone),
        sql`lower(${bookings.patientName}) = lower(${row.patientName})`,
        ne(bookings.id, row.id),
        until === undefined ? undefined : lte(sessions.date, until)
      )
    )
    .orderBy(desc(sessions.date), desc(sessions.startTime))
    .limit(limit)
  return rows.map(({ visit, ...past }) => ({ ...past, record: toRecord(visit) }))
}

export function toRecord(visit: VisitRow | null | undefined): VisitRecord | null {
  if (!visit) return null
  const { weightKg, bpUpper, bpLower, notes } = visit
  return { weightKg, bpUpper, bpLower, notes }
}
