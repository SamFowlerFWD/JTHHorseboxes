/**
 * Workshop visits: which days a visitor can ask for, and how they are
 * written. Used by the booking form (/book-a-visit) in the browser and by
 * /api/visit on the server, so both agree on what is a day JTH is open.
 *
 * A visit is a request, not a fixed booking. The form says so, and JTH
 * calls each visitor to confirm. Nothing here knows JTH's diary.
 *
 * Dates travel as "YYYY-MM-DD" strings and are read as UTC midnight, so the
 * weekday of a date is the same wherever the code runs.
 */

export type VisitTime = 'morning' | 'afternoon'

/** How far ahead a visitor can pick, in weeks (the form shows this many rows). */
export const VISIT_WEEKS_AHEAD = 4

/**
 * The parts of the day a visitor can choose. The workshop is open 8am to
 * 5pm on weekdays and 9am to 1pm on Saturday (lib/workshop.ts), so Saturday
 * has only a morning.
 */
export const VISIT_TIMES: { value: VisitTime; label: string }[] = [
  { value: 'morning', label: 'Morning' },
  { value: 'afternoon', label: 'Afternoon' },
]

/**
 * Days the workshop is shut besides Sundays and bank holidays, as
 * "YYYY-MM-DD". Add JTH's own closures here (a Christmas shutdown, a show
 * weekend) and the form stops offering them.
 */
export const EXTRA_CLOSED_DATES: string[] = []

const DAY_MS = 24 * 60 * 60 * 1000

/** "2027-01-03" -> a Date at UTC midnight. Null if it is not a real date. */
export function parseISODate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return null
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])))
  return d.toISOString().slice(0, 10) === iso ? d : null
}

/** A Date at UTC midnight -> "2027-01-03". */
export function toISODate(d: Date): string {
  return d.toISOString().slice(0, 10)
}

/** Today's date where the visitor is, as "YYYY-MM-DD". */
export function localTodayISO(now: Date = new Date()): string {
  return toISODate(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())))
}

function addDays(d: Date, n: number): Date {
  return new Date(d.getTime() + n * DAY_MS)
}

/** Easter Sunday (Gregorian), by the anonymous algorithm. */
function easterSunday(year: number): Date {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(Date.UTC(year, month - 1, day))
}

/** The first (n = 1) or last (n = -1) Monday of a month. */
function monday(year: number, month: number, n: 1 | -1): Date {
  if (n === 1) {
    const first = new Date(Date.UTC(year, month, 1))
    return addDays(first, (8 - first.getUTCDay()) % 7)
  }
  const last = new Date(Date.UTC(year, month + 1, 0))
  return addDays(last, -((last.getUTCDay() + 6) % 7))
}

const isWeekend = (d: Date) => d.getUTCDay() === 0 || d.getUTCDay() === 6

/**
 * Bank holidays in England and Wales for a year, worked out by the usual
 * rules: a holiday that falls at the weekend moves to the next weekday.
 * One-off holidays the government adds (a coronation, say) are not known
 * here; put those in EXTRA_CLOSED_DATES.
 */
export function bankHolidays(year: number): Set<string> {
  const days: Date[] = []
  const easter = easterSunday(year)
  days.push(addDays(easter, -2), addDays(easter, 1))
  days.push(monday(year, 4, 1), monday(year, 4, -1), monday(year, 7, -1))

  // New Year's Day, Christmas Day and Boxing Day are "substitute" holidays:
  // if one falls at the weekend, the next free weekday is the holiday.
  for (const fixed of [
    new Date(Date.UTC(year, 0, 1)),
    new Date(Date.UTC(year, 11, 25)),
    new Date(Date.UTC(year, 11, 26)),
  ]) {
    let d = fixed
    while (isWeekend(d) || days.some((x) => x.getTime() === d.getTime())) d = addDays(d, 1)
    days.push(d)
  }
  return new Set(days.map(toISODate))
}

/**
 * Whether the workshop is open on a day: not a Sunday, not a bank holiday,
 * not Christmas Day, Boxing Day or New Year's Day (even on a Saturday), and
 * not one of JTH's own closures.
 */
export function isOpenDay(iso: string): boolean {
  const d = parseISODate(iso)
  if (!d || d.getUTCDay() === 0) return false
  const md = iso.slice(5)
  if (md === '12-25' || md === '12-26' || md === '01-01') return false
  if (EXTRA_CLOSED_DATES.includes(iso)) return false
  return !bankHolidays(d.getUTCFullYear()).has(iso)
}

export function isSaturday(iso: string): boolean {
  return parseISODate(iso)?.getUTCDay() === 6
}

/**
 * Whether a visitor can ask for this day: open, after today, and within
 * the weeks the form shows (plus a week's slack, so a form left open
 * overnight still sends).
 */
export function isBookableDay(iso: string, todayISO: string): boolean {
  const day = parseISODate(iso)
  const today = parseISODate(todayISO)
  if (!day || !today) return false
  const ahead = Math.round((day.getTime() - today.getTime()) / DAY_MS)
  return ahead >= 1 && ahead <= (VISIT_WEEKS_AHEAD + 1) * 7 && isOpenDay(iso)
}

export type VisitDay = { iso: string; bookable: boolean }

/**
 * The days the form shows: weeks from the one containing tomorrow,
 * Monday to Saturday (the workshop is shut on Sunday).
 */
export function visitWeeks(todayISO: string, weeks = VISIT_WEEKS_AHEAD): VisitDay[][] {
  const today = parseISODate(todayISO)
  if (!today) return []
  // From tomorrow, or Monday if tomorrow is a Sunday, so the first row is
  // never a week that has already gone.
  let first = addDays(today, 1)
  if (first.getUTCDay() === 0) first = addDays(first, 1)
  const monday = addDays(first, -((first.getUTCDay() + 6) % 7))
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 6 }, (_, i) => {
      const iso = toISODate(addDays(monday, w * 7 + i))
      return { iso, bookable: isBookableDay(iso, todayISO) }
    })
  )
}

/** "2027-01-02" -> "Saturday 2 January 2027". */
export function visitDayLabel(iso: string, withYear = true): string {
  const d = parseISODate(iso)
  if (!d) return iso
  // Built by hand: en-GB formatting puts a comma after the weekday in some
  // runtimes and not others.
  const part = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' })
  const label = `${part({ weekday: 'long' })} ${d.getUTCDate()} ${part({ month: 'long' })}`
  return withYear ? `${label} ${d.getUTCFullYear()}` : label
}

/** "Saturday 2 January 2027, morning" */
export function visitWhenLabel(iso: string, time: VisitTime, withYear = true): string {
  return `${visitDayLabel(iso, withYear)}, ${time}`
}
