import type { SessionType } from "@shared/doctors"

import type { Language } from "@/stores/language-store"

const DAY_MS = 24 * 60 * 60 * 1000

const words = {
  en: { tomorrow: "tomorrow", MORNING: "morning", EVENING: "evening" },
  te: { tomorrow: "రేపు", MORNING: "ఉదయం", EVENING: "సాయంత్రం" },
}

/** "17:00" and "20:00" become "5–8 pm", or "సాయంత్రం 5–8" in Telugu. */
export function formatTimeRange(
  start: string,
  end: string,
  language: Language
): string {
  const from = toClockTime(start)
  const to = toClockTime(end)

  if (language === "te") {
    return `${getTeluguDayPart(start)} ${from.time}–${to.time}`
  }
  return from.period === to.period
    ? `${from.time}–${to.time} ${to.period}`
    : `${from.time} ${from.period}–${to.time} ${to.period}`
}

/** "tomorrow morning" or "Mon, 4 Jan morning". Both dates look like "2026-12-31". */
export function formatSessionDay(
  session: { date: string; type: SessionType },
  serverDate: string,
  language: Language
): string {
  const text = words[language]
  const date = new Date(session.date)
  const isTomorrow = date.getTime() - new Date(serverDate).getTime() === DAY_MS

  // A date without a time is read as UTC, so it must be shown as UTC too.
  const day = isTomorrow
    ? text.tomorrow
    : date.toLocaleDateString(`${language}-IN`, {
        weekday: "short",
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      })
  return `${day} ${text[session.type]}`
}

/** "17:30" becomes { time: "5:30", period: "pm" } */
function toClockTime(value: string) {
  const [hour = 0, minute = 0] = value.split(":").map(Number)
  const minutes = minute === 0 ? "" : `:${String(minute).padStart(2, "0")}`
  return {
    time: `${hour % 12 || 12}${minutes}`,
    period: hour < 12 ? "am" : "pm",
  }
}

function getTeluguDayPart(start: string) {
  if (start < "12:00") return "ఉదయం"
  if (start < "16:00") return "మధ్యాహ్నం"
  return "సాయంత్రం"
}
