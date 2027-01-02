import { and, eq, ne, sql } from "drizzle-orm"
import { bookings } from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"
import type { Transaction } from "./bookings.service.js"

type Patient = { name: string; phone: string }

/**
 * Nobody gets two tokens for one session: the same phone and name is the same person.
 * Lock the session first. Pass the booking that is being changed as exceptId.
 */
export async function checkNotInQueue(
  tx: Transaction,
  sessionId: string,
  { name, phone }: Patient,
  exceptId?: string
): Promise<void> {
  const [existing] = await tx
    .select({ id: bookings.id })
    .from(bookings)
    .where(
      and(
        eq(bookings.sessionId, sessionId),
        eq(bookings.status, "CONFIRMED"),
        ne(bookings.queueStatus, "DONE"),
        eq(bookings.patientPhone, phone),
        sql`lower(${bookings.patientName}) = lower(${name})`,
        exceptId === undefined ? undefined : ne(bookings.id, exceptId)
      )
    )
    .limit(1)
  if (existing) {
    throw new AppError(409, "ALREADY_IN_QUEUE", "This patient already has a token")
  }
}
