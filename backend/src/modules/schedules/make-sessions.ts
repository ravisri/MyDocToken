import { sql } from "drizzle-orm"
import { db } from "../../db/client.js"
import { schedules, sessions } from "../../db/schema.js"
import { getIndiaNow } from "../../lib/india-time.js"
import type { Transaction } from "../bookings/bookings.service.js"
import { DAYS_AHEAD } from "../bookings/seats.js"

/** A week more than patients can book, so a server that was off for some days loses nothing. */
const DAYS_TO_MAKE = DAYS_AHEAD + 7
const REPEAT_MS = 60 * 60 * 1000

/**
 * Adds the missing sessions from today on, from the usual week of every doctor, or of one. Safe to
 * run at any time, also on several servers at once: a session that exists stays as it is.
 */
export async function makeSessions(executor: typeof db | Transaction, doctorId?: string) {
  const today = getIndiaNow().date
  const ofDoctor = doctorId ? sql`where ${schedules.doctorId} = ${doctorId}` : sql``
  await executor.execute(sql`
    insert into ${sessions} (doctor_id, date, type, start_time, end_time, capacity)
    select ${schedules.doctorId}, ${today}::date + day.number, ${schedules.type},
      ${schedules.startTime}, ${schedules.endTime}, ${schedules.capacity}
    from ${schedules}
    join generate_series(0, ${DAYS_TO_MAKE}::int) as day(number)
      on extract(dow from ${today}::date + day.number) = ${schedules.weekday}
    ${ofDoctor}
    on conflict (doctor_id, date, type) do nothing`)
}

/** Now and every hour, so that a new day is ready long before patients can book it. */
export function keepMakingSessions(): { stop: () => void } {
  const run = () => {
    makeSessions(db).catch((error: unknown) => {
      // The next hour tries again.
      console.error("Could not add the sessions of the coming days:", error)
    })
  }
  run()
  const timer = setInterval(run, REPEAT_MS)
  return { stop: () => clearInterval(timer) }
}
