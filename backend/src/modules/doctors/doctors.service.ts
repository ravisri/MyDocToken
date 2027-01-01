import { and, asc, count, desc, eq, exists, gt, inArray, lte, or, sql, type SQL } from "drizzle-orm"
import type {
  Area,
  DoctorCard,
  DoctorListResponse,
  DoctorSort,
  Specialization,
} from "../../../../shared/doctors.js"
import { db } from "../../db/client.js"
import { clinics, doctors, sessions, specializationEnum, type Session } from "../../db/schema.js"
import { addDays, getIndiaNow } from "../../lib/india-time.js"
import {
  countSeats,
  DAYS_AHEAD,
  getCutoffTime,
  getSeatsLeft,
  seatsLeftSql,
} from "../bookings/seats.js"

const NEARBY_KM = 25

type Location = { lat: number; lng: number }

type DoctorFilters = {
  area?: string | undefined
  location?: Location | undefined
  specialization?: Specialization | undefined
  onlyToday: boolean
  sort: DoctorSort
  page: number
  limit: number
}

/** Areas that have at least one doctor. */
export async function listAreas(): Promise<Area[]> {
  return db
    .select({ name: clinics.area, city: clinics.city, doctorCount: count() })
    .from(clinics)
    .innerJoin(doctors, eq(doctors.clinicId, clinics.id))
    .groupBy(clinics.area, clinics.city)
    .orderBy(desc(count()), asc(clinics.area), asc(clinics.city))
}

/** "nearest" needs a location. Without one, that order is by name. */
export async function listDoctors(filters: DoctorFilters): Promise<DoctorListResponse> {
  const { area, location, specialization, onlyToday, sort, page, limit } = filters
  const now = getIndiaNow()
  const distance = location ? distanceKm(location) : undefined

  // and() skips the conditions that are undefined.
  const matches = and(
    area ? isInArea(area) : undefined,
    distance ? lte(distance, NEARBY_KM) : undefined,
    onlyToday ? hasSessionToday(now) : undefined
  )

  const [specializationCounts, nearestArea] = await Promise.all([
    countBySpecialization(matches),
    distance ? findNearestArea(distance) : null,
  ])
  const total = specialization
    ? specializationCounts[specialization]
    : Object.values(specializationCounts).reduce((sum, value) => sum + value, 0)

  const rows = await db
    .select({
      doctor: doctors,
      clinic: clinics,
      distanceKm: distance ?? sql<null>`null`,
    })
    .from(doctors)
    .innerJoin(clinics, eq(clinics.id, doctors.clinicId))
    .where(and(matches, specialization ? eq(doctors.specialization, specialization) : undefined))
    .orderBy(
      ...(sort === "fee" ? [asc(doctors.fee)] : []),
      ...(sort === "tokens" ? [desc(tokensToday(now))] : []),
      // Equal doctors need a fixed order, or one could appear on two pages.
      ...(distance ? [asc(distance)] : []),
      asc(doctors.name),
      asc(doctors.id)
    )
    .limit(limit)
    .offset((page - 1) * limit)

  // One query for all doctors, instead of one query per doctor.
  const upcoming = await findUpcomingSessions(
    rows.map((row) => row.doctor.id),
    now
  )
  const getCounts = await countSeats(upcoming.map((session) => session.id))
  const withSeats = upcoming.map((session) => ({
    ...session,
    seatsLeft: getSeatsLeft(session, getCounts(session.id)),
  }))

  return {
    serverDate: now.date,
    doctors: rows.map(({ doctor, clinic, distanceKm }) => ({
      id: doctor.id,
      name: doctor.name,
      specialization: doctor.specialization,
      clinic: { id: clinic.id, name: clinic.name },
      distanceKm: distanceKm === null ? null : Math.round(distanceKm * 10) / 10,
      fee: doctor.fee,
      paymentMode: clinic.paymentMode,
      ...summarizeSessions(
        withSeats.filter((session) => session.doctorId === doctor.id),
        now.date
      ),
    })),
    total,
    specializationCounts,
    nearestArea,
  }
}

/** Ignores the other filters, so the name stays the same while the patient filters. */
async function findNearestArea(
  distance: SQL<number>
): Promise<DoctorListResponse["nearestArea"]> {
  const [nearest] = await db
    .select({ name: clinics.area, city: clinics.city })
    .from(clinics)
    .innerJoin(doctors, eq(doctors.clinicId, clinics.id))
    .where(lte(distance, NEARBY_KM))
    .orderBy(asc(distance), asc(clinics.id))
    .limit(1)
  return nearest ?? null
}

async function countBySpecialization(
  matches: SQL | undefined
): Promise<Record<Specialization, number>> {
  const rows = await db
    .select({ specialization: doctors.specialization, value: count() })
    .from(doctors)
    .innerJoin(clinics, eq(clinics.id, doctors.clinicId))
    .where(matches)
    .groupBy(doctors.specialization)

  // The database returns no row for a specialization without doctors, so start from 0.
  const counts = Object.fromEntries(
    specializationEnum.enumValues.map((id) => [id, 0])
  ) as Record<Specialization, number>
  for (const row of rows) counts[row.specialization] = row.value
  return counts
}

/** Accepts "Hanamkonda", and "Hanamkonda, Warangal" for names used in several cities. */
function isInArea(area: string): SQL | undefined {
  return or(
    sql`lower(${clinics.area}) = lower(${area})`,
    sql`lower(${clinics.area} || ', ' || ${clinics.city}) = lower(${area})`
  )
}

/** Straight-line distance between the patient and the clinic (haversine formula). */
function distanceKm({ lat, lng }: Location): SQL<number> {
  return sql<number>`(12742 * asin(sqrt(least(1,
    power(sin(radians(${clinics.latitude} - ${lat}::float8) / 2), 2)
    + cos(radians(${lat}::float8)) * cos(radians(${clinics.latitude}))
      * power(sin(radians(${clinics.longitude} - ${lng}::float8) / 2), 2)
  ))))`
}

type IndiaNow = ReturnType<typeof getIndiaNow>

/** A full session counts too: the card then says when the next one is. */
function hasSessionToday(now: IndiaNow): SQL {
  return exists(
    db
      .select({ id: sessions.id })
      .from(sessions)
      .where(
        and(
          eq(sessions.doctorId, doctors.id),
          eq(sessions.date, now.date),
          gt(sessions.endTime, getCutoffTime(now))
        )
      )
  )
}

/** Tokens left in the session the card shows: the first one today that still has some. */
function tokensToday(now: IndiaNow): SQL {
  const seatsLeft = seatsLeftSql()
  const firstOpenSession = db
    .select({ seatsLeft })
    .from(sessions)
    .where(
      and(
        eq(sessions.doctorId, doctors.id),
        eq(sessions.date, now.date),
        gt(sessions.endTime, getCutoffTime(now)),
        gt(seatsLeft, 0)
      )
    )
    .orderBy(asc(sessions.startTime))
    .limit(1)
  return sql`coalesce((${firstOpenSession}), 0)`
}

/** Sessions that are not over for booking, earliest first. They can be full. */
async function findUpcomingSessions(doctorIds: string[], now: IndiaNow) {
  if (doctorIds.length === 0) return []
  const { date } = now

  return db
    .select()
    .from(sessions)
    .where(
      and(
        inArray(sessions.doctorId, doctorIds),
        lte(sessions.date, addDays(date, DAYS_AHEAD)),
        or(
          gt(sessions.date, date),
          and(eq(sessions.date, date), gt(sessions.endTime, getCutoffTime(now)))
        )
      )
    )
    .orderBy(asc(sessions.date), asc(sessions.startTime))
}

/** Picks what one card shows from one doctor's upcoming sessions. */
function summarizeSessions(
  upcoming: (Session & { seatsLeft: number })[],
  todayDate: string
): Pick<DoctorCard, "today" | "nextAvailable"> {
  const todaySessions = upcoming.filter((session) => session.date === todayDate)
  const openToday = todaySessions.find((session) => session.seatsLeft > 0)
  const shownToday = openToday ?? todaySessions[0]

  const nextOpen = openToday
    ? undefined
    : upcoming.find((session) => session.date > todayDate && session.seatsLeft > 0)

  return {
    today: shownToday
      ? {
          start: shownToday.startTime.slice(0, 5),
          end: shownToday.endTime.slice(0, 5),
          seatsLeft: shownToday.seatsLeft,
        }
      : null,
    nextAvailable: nextOpen ? { date: nextOpen.date, type: nextOpen.type } : null,
  }
}
