// The Swedish format is "2026-12-31 17:05:00", the same order the database uses.
const indiaFormat = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Kolkata",
  dateStyle: "short",
  timeStyle: "medium",
})

/** The date and time on a clock in India, wherever this server runs. */
export function getIndiaNow(): { date: string; time: string } {
  const [date = "", time = ""] = indiaFormat.format(new Date()).split(" ")
  return { date, time }
}

/** addDays("2026-12-31", 1) is "2027-01-01" */
export function addDays(date: string, days: number): string {
  const result = new Date(`${date}T00:00:00Z`)
  result.setUTCDate(result.getUTCDate() + days)
  return result.toISOString().slice(0, 10)
}
