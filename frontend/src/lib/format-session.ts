import type { SessionType } from "@shared/doctors"

import type { Language } from "@/stores/language-store"

const DAY_MS = 24 * 60 * 60 * 1000

const words = {
  en: {
    today: "this",
    todayName: "Today",
    tomorrow: "tomorrow",
    MORNING: "morning",
    EVENING: "evening",
    everyDay: "Every day",
    dayRange: (first: string, last: string) => `${first} to ${last}`,
  },
  te: {
    today: "ఈ రోజు",
    todayName: "ఈ రోజు",
    tomorrow: "రేపు",
    MORNING: "ఉదయం",
    EVENING: "సాయంత్రం",
    everyDay: "ప్రతి రోజు",
    dayRange: (first: string, last: string) => `${first} నుంచి ${last} వరకు`,
  },
}

/**
 * "17:00" and "20:00" become "5–8 pm", or "సాయంత్రం 5–8" in Telugu.
 * Use withDayPart: false when the text beside it already says morning or evening.
 */
export function formatTimeRange(
  start: string,
  end: string,
  language: Language,
  { withDayPart = true } = {}
): string {
  const from = toClockTime(start)
  const to = toClockTime(end)

  if (language === "te") {
    const range = `${from.time}–${to.time}`
    return withDayPart ? `${getTeluguDayPart(start)} ${range}` : range
  }
  return from.period === to.period
    ? `${from.time}–${to.time} ${to.period}`
    : `${from.time} ${from.period}–${to.time} ${to.period}`
}

/**
 * "17:00" becomes "5 pm", or "సాయంత్రం 5" in Telugu.
 * Use withMinutes: true for "5:00 pm", where times stand in a list.
 */
export function formatTime(
  value: string,
  language: Language,
  { withMinutes = false } = {}
): string {
  const { time, period } = toClockTime(value, withMinutes)
  return language === "te"
    ? `${getTeluguDayPart(value)} ${time}`
    : `${time} ${period}`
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

  const day = isTomorrow ? text.tomorrow : formatDate(session.date, language)
  return `${day} ${text[session.type]}`
}

/** "Mon, 4 Jan". The date looks like "2027-01-04". */
export function formatDate(date: string, language: Language): string {
  // A date without a time is read as UTC, so it must be shown as UTC too.
  return shortenMonth(
    new Date(date).toLocaleDateString(`${language}-IN`, {
      weekday: "short",
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    })
  )
}

/** Browsers write "Sept" for India, but all other months have three letters. */
function shortenMonth(text: string): string {
  return text.replace(/\bSept\b/, "Sep")
}

/** "Today" or "Mon, 4 Jan". */
export function formatDay(
  date: string,
  serverDate: string,
  language: Language
): string {
  return date === serverDate
    ? words[language].todayName
    : formatDate(date, language)
}

/** "Today, 31 Dec" or "Mon, 4 Jan". */
export function formatDayAndDate(
  date: string,
  serverDate: string,
  language: Language
): string {
  if (date !== serverDate) return formatDate(date, language)
  const { day, month } = getDateParts(date, language)
  return `${words[language].todayName}, ${day} ${month}`
}

/** "14 Nov", or "14 Nov 2025" when that is not the year of today. */
export function formatVisitDate(
  date: string,
  today: string,
  language: Language
): string {
  const { day, month } = getDateParts(date, language)
  const year = date.slice(0, 4)
  return year === today.slice(0, 4)
    ? `${day} ${month}`
    : `${day} ${month} ${year}`
}

/** The parts of "Mon 4 Jan", to show them under each other. */
export function getDateParts(date: string, language: Language) {
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Date(date).toLocaleDateString(`${language}-IN`, {
      ...options,
      timeZone: "UTC",
    })
  return {
    weekday: format({ weekday: "short" }),
    day: format({ day: "numeric" }),
    month: shortenMonth(format({ month: "short" })),
  }
}

/** The same day as a title: "This evening", "Tomorrow morning" or "Mon, 4 Jan morning". */
export function formatSessionTitle(
  session: { date: string; type: SessionType },
  serverDate: string,
  language: Language
): string {
  const text = words[language]
  const day =
    session.date === serverDate
      ? `${text.today} ${text[session.type]}`
      : formatSessionDay(session, serverDate, language)
  return day.charAt(0).toUpperCase() + day.slice(1)
}

/**
 * [1, 2, 3, 4, 5, 6] becomes "Monday to Saturday", and [1, 4] "Monday and Thursday".
 * Use isShort: true for "Mon–Sat" and "Mon and Thu".
 */
export function formatWeekdays(
  weekdays: number[],
  language: Language,
  { isShort = false } = {}
): string {
  const text = words[language]
  if (weekdays.length === 7) return text.everyDay

  // The week starts on Monday here, so Sunday (0) counts as day 7.
  const days = weekdays.map((day) => day || 7).sort((a, b) => a - b)
  const names = days.map((day) => getWeekdayName(day, language, isShort))
  const firstDay = days[0] ?? 0
  const isOneRun = days.every((day, index) => day === firstDay + index)

  if (days.length > 2 && isOneRun) {
    const first = names[0] ?? ""
    const last = names.at(-1) ?? ""
    return isShort ? `${first}–${last}` : text.dayRange(first, last)
  }
  return new Intl.ListFormat(`${language}-IN`).format(names)
}

/** The time in India, like "10:42 am". The value is an ISO date and time. */
export function formatClock(value: string, language: Language): string {
  return new Date(value).toLocaleTimeString(`${language}-IN`, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  })
}

/** The same without "am" or "pm", like "10:42". Only where the text around it makes that clear. */
export function formatShortClock(value: string, language: Language): string {
  return new Intl.DateTimeFormat(`${language}-IN`, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  })
    .formatToParts(new Date(value))
    .filter(({ type }) => type !== "dayPeriod")
    .map(({ value: part }) => part)
    .join("")
    .trim()
}

/** "10:51 am", or "Fri, 1 Jan, 10:51 am" when that was not today in India. */
export function formatSentAt(
  value: string,
  serverDate: string,
  language: Language
): string {
  const clock = formatClock(value, language)
  const date = getIndiaDate(value)
  return date === serverDate ? clock : `${formatDate(date, language)}, ${clock}`
}

/** The same, but always with the day: "Today, 10:51 am". */
export function formatSentDay(
  value: string,
  serverDate: string,
  language: Language
): string {
  const day = formatDay(getIndiaDate(value), serverDate, language)
  return `${day}, ${formatClock(value, language)}`
}

/** The date in India of an ISO date and time. */
export function getIndiaDate(value: string) {
  // This locale writes dates as "2026-12-31", like the server.
  return new Date(value).toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  })
}

function getWeekdayName(day: number, language: Language, isShort: boolean) {
  // 1 January 2024 was a Monday.
  return new Date(Date.UTC(2024, 0, day)).toLocaleDateString(`${language}-IN`, {
    weekday: isShort ? "short" : "long",
    timeZone: "UTC",
  })
}

/** "17:30" becomes { time: "5:30", period: "pm" } */
function toClockTime(value: string, withMinutes = false) {
  const [hour = 0, minute = 0] = value.split(":").map(Number)
  const minutes =
    minute === 0 && !withMinutes ? "" : `:${String(minute).padStart(2, "0")}`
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
