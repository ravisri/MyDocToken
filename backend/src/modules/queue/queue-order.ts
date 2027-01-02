import type { QueueStatus } from "../../../../shared/queue.js"

type QueueEntry = {
  tokenNumber: number
  queueStatus: QueueStatus
  turnsToWait: number
}

/**
 * The patients who are at the clinic, in the order the doctor calls them: by token number, but
 * someone who came back first lets others go. This is the only place for that order.
 * Calling a patient must lower turnsToWait by 1 for everyone else who waits.
 */
export function getCallingOrder<Entry extends QueueEntry>(entries: Entry[]): Entry[] {
  const waiting = entries
    .filter(({ queueStatus }) => queueStatus === "CHECKED_IN" || queueStatus === "RETURNED")
    .sort((a, b) => a.turnsToWait - b.turnsToWait || a.tokenNumber - b.tokenNumber)
  const order = waiting.filter(({ turnsToWait }) => turnsToWait === 0)
  for (const entry of waiting) {
    // With fewer people waiting, this puts them at the end.
    if (entry.turnsToWait > 0) order.splice(entry.turnsToWait, 0, entry)
  }
  return order
}

/**
 * The order of the reception's list: with the doctor, next, skipped, then everyone else with
 * the people who have not arrived between them by token. No-shows come last.
 */
export function getListOrder<Entry extends QueueEntry>(entries: Entry[]): Entry[] {
  const byToken = [...entries].sort((a, b) => a.tokenNumber - b.tokenNumber)
  const withStatus = (status: QueueStatus) =>
    byToken.filter(({ queueStatus }) => queueStatus === status)
  const [next, ...later] = getCallingOrder(entries)
  const notArrived = withStatus("NOT_ARRIVED")

  const rest: Entry[] = []
  for (const entry of later) {
    // Someone who came back has an old, low number that says nothing about their place.
    while (
      entry.turnsToWait === 0 &&
      notArrived[0] &&
      notArrived[0].tokenNumber < entry.tokenNumber
    ) {
      rest.push(...notArrived.splice(0, 1))
    }
    rest.push(entry)
  }

  return [
    ...withStatus("WITH_DOCTOR"),
    ...(next ? [next] : []),
    ...withStatus("SKIPPED"),
    ...rest,
    ...notArrived,
    ...withStatus("NO_SHOW"),
  ]
}
