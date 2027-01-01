import type { Booking } from "@shared/bookings"

/**
 * WAITING: the session has not started. STARTED: it has, but it is not this patient's turn.
 * DUE: the expected time has passed. OVER: the session has ended.
 */
export type VisitStage = "WAITING" | "STARTED" | "DUE" | "OVER"

/** Uses the server's time, because the phone's clock can be wrong. */
export function getVisitStage({
  session,
  estimatedAt,
  serverNow,
}: Booking): VisitStage {
  const now = Date.parse(serverNow)
  // Session times are India time, which is always 5:30 ahead of UTC.
  const toTime = (time: string) =>
    Date.parse(`${session.date}T${time}:00+05:30`)

  if (now >= toTime(session.end)) return "OVER"
  if (now >= Date.parse(estimatedAt)) return "DUE"
  return now >= toTime(session.start) ? "STARTED" : "WAITING"
}
