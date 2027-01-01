import { and, asc, avg, count, desc, eq, gte, lte } from "drizzle-orm"
import type {
  DoctorAvailabilityResponse,
  DoctorFeedbackResponse,
  DoctorProfile,
  DoctorTiming,
  SessionAvailability,
  SessionType,
} from "../../../../shared/doctors.js"
import { db } from "../../db/client.js"
import { clinics, doctors, feedback, sessions, type Session } from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"
import { addDays, getIndiaNow } from "../../lib/india-time.js"
import { canBookOnline } from "../bookings/online-booking.js"
import {
  countSeatsFor,
  estimateNextVisit,
  getSeatsLeft,
  getSessionStatus,
  type OwnHold,
  type SeatCounts,
} from "../bookings/seats.js"

export async function getDoctorProfile(doctorId: string): Promise<DoctorProfile> {
  const today = getIndiaNow().date
  const [rows, ratings, week] = await Promise.all([
    db
      .select({ doctor: doctors, clinic: clinics })
      .from(doctors)
      .innerJoin(clinics, eq(clinics.id, doctors.clinicId))
      .where(eq(doctors.id, doctorId)),
    db
      .select({ average: avg(feedback.rating).mapWith(Number), count: count() })
      .from(feedback)
      .where(eq(feedback.doctorId, doctorId)),
    // Today and the next 6 days: every weekday once.
    findSessions(doctorId, today, addDays(today, 6)),
  ])

  const [row] = rows
  if (!row) throw doctorNotFound()
  const { doctor, clinic } = row
  const [rating] = ratings

  return {
    id: doctor.id,
    name: doctor.name,
    specialization: doctor.specialization,
    fee: doctor.fee,
    paymentMode: clinic.paymentMode,
    canBookOnline: canBookOnline(clinic),
    clinic: {
      id: clinic.id,
      name: clinic.name,
      address: clinic.address,
      area: clinic.area,
      city: clinic.city,
      latitude: clinic.latitude,
      longitude: clinic.longitude,
      isVerified: clinic.verifiedAt !== null,
    },
    rating:
      rating && rating.count > 0
        ? { average: Math.round(rating.average * 10) / 10, count: rating.count }
        : null,
    timings: summarizeTimings(week),
  }
}

/** Seats of every session on `days` days, starting with `from` (today if left out), as this user sees them. */
export async function getDoctorAvailability(
  userId: string,
  doctorId: string,
  { from, days }: { from?: string | undefined; days: number }
): Promise<DoctorAvailabilityResponse> {
  const now = getIndiaNow()
  const firstDate = from ?? now.date
  const [found] = await Promise.all([
    findSessions(doctorId, firstDate, addDays(firstDate, days - 1)),
    requireDoctor(doctorId),
  ])
  const getCounts = await countSeatsFor(
    userId,
    found.map((session) => session.id)
  )

  return {
    serverNow: new Date().toISOString(),
    serverDate: now.date,
    days: Array.from({ length: days }, (_, index) => {
      const date = addDays(firstDate, index)
      return {
        date,
        sessions: found
          .filter((session) => session.date === date)
          .map((session) => toAvailability(session, getCounts(session.id), now)),
      }
    }),
  }
}

export async function listDoctorFeedback(
  doctorId: string,
  { page, limit }: { page: number; limit: number }
): Promise<DoctorFeedbackResponse> {
  const [reviews, totals] = await Promise.all([
    db
      .select({
        id: feedback.id,
        patientName: feedback.patientName,
        rating: feedback.rating,
        comment: feedback.comment,
        doctorReply: feedback.doctorReply,
      })
      .from(feedback)
      .where(eq(feedback.doctorId, doctorId))
      // The ID keeps reviews of the same moment in a fixed order across pages.
      .orderBy(desc(feedback.createdAt), asc(feedback.id))
      .limit(limit)
      .offset((page - 1) * limit),
    db.select({ value: count() }).from(feedback).where(eq(feedback.doctorId, doctorId)),
    requireDoctor(doctorId),
  ])
  return { reviews, total: totals[0]?.value ?? 0 }
}

async function requireDoctor(doctorId: string) {
  const [doctor] = await db
    .select({ id: doctors.id })
    .from(doctors)
    .where(eq(doctors.id, doctorId))
  if (!doctor) throw doctorNotFound()
}

function doctorNotFound() {
  return new AppError(404, "NOT_FOUND", "This doctor does not exist")
}

/** Both dates are included. Earliest first. */
async function findSessions(doctorId: string, from: string, to: string): Promise<Session[]> {
  return db
    .select()
    .from(sessions)
    .where(and(eq(sessions.doctorId, doctorId), gte(sessions.date, from), lte(sessions.date, to)))
    .orderBy(asc(sessions.date), asc(sessions.startTime))
}

/**
 * The usual week, worked out from one week of sessions. When O6 adds the schedules table,
 * read it from there: until then, one day off looks like a day the doctor never works.
 */
function summarizeTimings(week: Session[]): DoctorProfile["timings"] {
  const weekdays = new Set(week.map((session) => new Date(session.date).getUTCDay()))
  // If the times differ between days, the first day wins.
  const byType = new Map<SessionType, DoctorTiming>()
  for (const session of week) {
    if (!byType.has(session.type)) byType.set(session.type, toTiming(session))
  }
  return {
    weekdays: [...weekdays].sort(),
    sessions: [...byType.values()].sort((a, b) => a.start.localeCompare(b.start)),
  }
}

function toTiming({ type, startTime, endTime }: Session): DoctorTiming {
  return { type, start: startTime.slice(0, 5), end: endTime.slice(0, 5) }
}

function toAvailability(
  session: Session,
  counts: SeatCounts & { ownHold: OwnHold | null },
  now: ReturnType<typeof getIndiaNow>
): SessionAvailability {
  const { confirmed, pending, held, lastToken, ownHold } = counts
  const status = getSessionStatus(session, counts, now)
  const isOpen = status === "OPEN"

  return {
    id: session.id,
    ...toTiming(session),
    status,
    capacity: session.capacity,
    confirmed,
    pending,
    held,
    seatsLeft: getSeatsLeft(session, counts),
    nextToken: isOpen ? (ownHold?.token ?? lastToken + 1) : null,
    estimatedAt: isOpen
      ? (ownHold?.estimatedAt ?? estimateNextVisit(session, counts)).toISOString()
      : null,
  }
}
