/**
 * Puts today's queue of the sample doctor back to the start of the demo, as in the design of D1:
 * some seen, one skipped, one with the doctor, two waiting and four not arrived.
 * Development only. It lists the changes, and makes them only with --yes:
 * npm run db:demo-queue -- --yes
 */
import {
  and,
  asc,
  eq,
  gt,
  inArray,
  isNull,
  notInArray,
  or,
  TransactionRollbackError,
} from "drizzle-orm"
import { env } from "../config/env.js"
import { addDays, getIndiaNow, toIndiaDate } from "../lib/india-time.js"
import { formatRef } from "../modules/bookings/bookings.service.js"
import { countSeats, estimateNextVisit } from "../modules/bookings/seats.js"
import { closeDatabase, db } from "./client.js"
import { ONLINE_PATIENT_ID, SAMPLE_DOCTOR_ID, SAMPLE_PHONE, sampleQueue } from "./sample-queue.js"
import {
  bookingEvents,
  bookings,
  doctors,
  sessions,
  visits,
  type BookingRow,
} from "./schema.js"

/** The last ones of sampleQueue, who are not seen yet. */
const ACTIVE = sampleQueue.filter(({ status }) => status !== "COMPLETED")
const SEEN = sampleQueue.filter(({ status }) => status === "COMPLETED")
/** Who came before, so that D1 shows a date as "Last visit", and D2 the records. */
const RETURNING_PATIENT = "Sana Sheikh"
const PAST_RECORDS = [
  {
    day: "11-14",
    weightKg: 21,
    notes: "Fever for 2 days. Rest and fluids. Come back if it does not stop.",
  },
  { day: "09-02", weightKg: 20, notes: "Cold. Rest and fluids." },
]

async function resetDemoQueue(isConfirmed: boolean): Promise<void> {
  if (!env.DEV_SIGN_IN_ENABLED) {
    throw new Error("Only for development: DEV_SIGN_IN_ENABLED is off")
  }
  await db.transaction(async (tx) => {
    const today = getIndiaNow().date
    const [row] = await tx
      .select({ session: sessions, fee: doctors.fee })
      .from(sessions)
      .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
      .where(
        and(
          eq(sessions.doctorId, SAMPLE_DOCTOR_ID),
          eq(sessions.date, today),
          eq(sessions.type, "EVENING")
        )
      )
      .for("update", { of: sessions })
    if (!row) throw new Error("The sample doctor has no session today. Run: npm run db:seed")
    const { session, fee } = row

    const inSession = eq(bookings.sessionId, session.id)
    const samples = await tx
      .select()
      .from(bookings)
      .where(
        and(
          inSession,
          inArray(bookings.status, ["CONFIRMED", "COMPLETED"]),
          or(
            eq(bookings.userId, ONLINE_PATIENT_ID),
            // The walk-in of the seed.
            and(
              isNull(bookings.userId),
              eq(bookings.patientPhone, SAMPLE_PHONE),
              inArray(
                bookings.patientName,
                sampleQueue.flatMap(({ patientName }) => patientName ?? [])
              )
            ),
            // An older seed: no account and no details. Real bookings have one of them, and
            // only an emergency without a token has neither.
            and(
              isNull(bookings.userId),
              isNull(bookings.patientName),
              isNull(bookings.patientPhone),
              gt(bookings.tokenNumber, 0)
            )
          )
        )
      )
      .orderBy(asc(bookings.tokenNumber))
    const sampleIds = samples.map(({ id }) => id)
    const others = await tx
      .select()
      .from(bookings)
      .where(
        and(
          inSession,
          eq(bookings.status, "CONFIRMED"),
          sampleIds.length > 0 ? notInArray(bookings.id, sampleIds) : undefined
        )
      )
    const emergencies = others.filter(({ tokenNumber }) => tokenNumber < 0)
    const inside = others.filter(
      ({ tokenNumber, queueStatus }) => tokenNumber > 0 && queueStatus === "WITH_DOCTOR"
    )

    console.log(`${session.date}, ${session.startTime.slice(0, 5)}–${session.endTime.slice(0, 5)}`)
    const missing = Math.max(0, ACTIVE.length - samples.length)
    const firstActive = samples.length + missing - ACTIVE.length
    const getPatient = (index: number) =>
      index < firstActive ? SEEN[index % SEEN.length] : ACTIVE[index - firstActive]

    // First everyone out: the database allows one patient with the doctor.
    if (sampleIds.length > 0) {
      await tx
        .update(bookings)
        .set({ status: "CONFIRMED", queueStatus: "NOT_ARRIVED", turnsToWait: 0 })
        .where(inArray(bookings.id, sampleIds))
      // Old calls would show as "Emergency" on D1 and in the history on R4.
      await tx
        .delete(bookingEvents)
        .where(
          and(
            inArray(bookingEvents.bookingId, sampleIds),
            inArray(bookingEvents.kind, ["QUEUE", "WAITED"])
          )
        )
      const removed = await tx
        .delete(visits)
        .where(inArray(visits.bookingId, sampleIds))
        .returning({ id: visits.bookingId })
      if (removed.length > 0) console.log(`  ${removed.length} visit records of today: removed`)
    }
    for (const booking of emergencies) {
      await tx.update(bookings).set({ status: "CANCELLED" }).where(eq(bookings.id, booking.id))
      console.log(`  ${describe(booking)}: emergency, cancelled`)
    }
    for (const booking of inside) {
      await tx
        .update(bookings)
        .set({ queueStatus: "CHECKED_IN", turnsToWait: 0 })
        .where(eq(bookings.id, booking.id))
      console.log(`  ${describe(booking)}: not sample data, from WITH_DOCTOR to CHECKED_IN`)
    }

    for (const [index, booking] of samples.entries()) {
      const next = toValues(getPatient(index))
      await tx.update(bookings).set(next).where(eq(bookings.id, booking.id))
      console.log(
        `  ${describe(booking)}: ${booking.patientName ?? "no name"}, ${booking.queueStatus}` +
          ` -> ${next.patientName}, ${next.queueStatus}`
      )
    }
    for (let index = samples.length; index < samples.length + missing; index++) {
      const counts = (await countSeats([session.id], tx))(session.id)
      const next = toValues(getPatient(index))
      const tokenNumber = counts.lastToken + 1
      await tx.insert(bookings).values({
        ...next,
        sessionId: session.id,
        userId: ONLINE_PATIENT_ID,
        tokenNumber,
        fee,
        estimatedAt: estimateNextVisit(session, counts),
        paidAt: new Date(),
        paidWith: "UPI",
      })
      console.log(`  token ${tokenNumber}: new, ${next.patientName}, ${next.queueStatus}`)
    }

    const untouched = others.length - emergencies.length - inside.length
    console.log(`  ${untouched} other confirmed bookings stay as they are`)
    for (const record of PAST_RECORDS) await addPastVisit(tx, today, fee, record)

    // A preview runs the same code, so it cannot differ from the real change.
    if (!isConfirmed) tx.rollback()
  })
}

/** One seen visit with its record, the last time it was this day of the year. */
async function addPastVisit(
  tx: Transaction,
  today: string,
  fee: number,
  { day, weightKg, notes }: (typeof PAST_RECORDS)[number]
): Promise<void> {
  const patient = ACTIVE.find(({ patientName }) => patientName === RETURNING_PATIENT)
  const year = Number(today.slice(0, 4))
  const date = `${year}-${day}` < today ? `${year}-${day}` : `${year - 1}-${day}`
  const times = { startTime: "18:00:00", endTime: "21:00:00" }
  await tx
    .insert(sessions)
    .values({ doctorId: SAMPLE_DOCTOR_ID, date, type: "EVENING", ...times, capacity: 30 })
    .onConflictDoNothing()
  const [session] = await tx
    .select({ id: sessions.id })
    .from(sessions)
    .where(
      and(
        eq(sessions.doctorId, SAMPLE_DOCTOR_ID),
        eq(sessions.date, date),
        eq(sessions.type, "EVENING")
      )
    )
  if (!session) throw new Error("The earlier session was not saved")
  const start = toIndiaDate(date, times.startTime)
  const added = await tx
    .insert(bookings)
    .values({
      ...toValues(patient),
      queueStatus: "DONE",
      status: "COMPLETED",
      sessionId: session.id,
      userId: ONLINE_PATIENT_ID,
      tokenNumber: 1,
      fee,
      estimatedAt: start,
      paidAt: start,
      paidWith: "UPI",
      createdAt: toIndiaDate(addDays(date, -1), "10:00:00"),
    })
    .onConflictDoNothing()
    .returning({ id: bookings.id })
  if (added.length > 0) console.log(`  ${date}: new, a seen visit of ${RETURNING_PATIENT}`)

  // Also for a visit that an older version of this command added without a record.
  const [visit] = await tx
    .select({ id: bookings.id })
    .from(bookings)
    .where(
      and(
        eq(bookings.sessionId, session.id),
        eq(bookings.userId, ONLINE_PATIENT_ID),
        eq(bookings.patientName, RETURNING_PATIENT),
        eq(bookings.status, "COMPLETED")
      )
    )
    .limit(1)
  if (!visit) return
  const saved = await tx
    .insert(visits)
    .values({ bookingId: visit.id, weightKg, notes, savedAt: start })
    .onConflictDoNothing()
    .returning({ id: visits.bookingId })
  if (saved.length > 0) console.log(`  ${date}: new, the record of that visit`)
}

function toValues(patient: (typeof sampleQueue)[number] = {}) {
  return {
    patientName: patient.patientName,
    patientAge: patient.patientAge,
    patientPhone: SAMPLE_PHONE,
    problems: patient.problems ?? (patient.isWalkIn ? [] : ["FEVER" as const]),
    status: patient.status ?? ("CONFIRMED" as const),
    queueStatus: patient.queueStatus ?? ("NOT_ARRIVED" as const),
    turnsToWait: 0,
  }
}

function describe({ tokenNumber, refNumber }: BookingRow): string {
  return `token ${tokenNumber} (${formatRef(refNumber)})`
}

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

const isConfirmed = process.argv.includes("--yes")
try {
  await resetDemoQueue(isConfirmed)
  console.log("Done. Sign in as Doctor to see it")
} catch (error) {
  if (error instanceof TransactionRollbackError) {
    console.log("Nothing was changed. To do this: npm run db:demo-queue -- --yes")
  } else {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  }
} finally {
  await closeDatabase()
}
