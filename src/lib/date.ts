/**
 * Time-zone-aware formatting. Dates are always shown in the wedding's time zone,
 * so a guest opening the link abroad still sees the local ceremony time.
 * Pure Intl — safe to use in Node at build time.
 */

const cache = new Map<string, Intl.DateTimeFormat>()

function fmt(locale: string, options: Intl.DateTimeFormatOptions) {
  const key = locale + JSON.stringify(options)
  let f = cache.get(key)
  if (!f) {
    f = new Intl.DateTimeFormat(locale, options)
    cache.set(key, f)
  }
  return f
}

export interface DateParts {
  weekday: string
  day: string
  month: string
  monthShort: string
  monthNumber: string
  year: string
}

export function dateParts(iso: string, timeZone: string, locale: string): DateParts {
  const d = new Date(iso)
  const get = (opts: Intl.DateTimeFormatOptions, type: Intl.DateTimeFormatPartTypes) =>
    fmt(locale, { timeZone, ...opts })
      .formatToParts(d)
      .find((p) => p.type === type)?.value ?? ''
  return {
    weekday: get({ weekday: 'long' }, 'weekday'),
    day: get({ day: 'numeric' }, 'day'),
    month: get({ month: 'long' }, 'month'),
    monthShort: get({ month: 'short' }, 'month'),
    monthNumber: get({ month: '2-digit' }, 'month'),
    year: get({ year: 'numeric' }, 'year'),
  }
}

/** "Friday, 12 February 2027" */
export function longDate(iso: string, timeZone: string, locale: string) {
  const p = dateParts(iso, timeZone, locale)
  return `${p.weekday}, ${p.day} ${p.month} ${p.year}`
}

/** "12 February 2027" */
export function mediumDate(iso: string, timeZone: string, locale: string) {
  const p = dateParts(iso, timeZone, locale)
  return `${p.day} ${p.month} ${p.year}`
}

/** "7:30 pm" */
export function timeOf(iso: string, timeZone: string, locale: string) {
  return fmt(locale, { timeZone, hour: 'numeric', minute: '2-digit', hour12: true })
    .format(new Date(iso))
    .replace(/\s?(AM|PM)$/i, (m) => ' ' + m.trim().toLowerCase())
}

/** Short zone label, e.g. "IST" / "GMT+5:30". */
export function zoneLabel(iso: string, timeZone: string, locale: string) {
  return (
    fmt(locale, { timeZone, timeZoneName: 'short' })
      .formatToParts(new Date(iso))
      .find((p) => p.type === 'timeZoneName')?.value ?? ''
  )
}

/** True when the visitor's own zone differs from the wedding's, at that moment. */
export function visitorInDifferentZone(iso: string, timeZone: string) {
  try {
    const d = new Date(iso)
    const a = fmt('en-US', { timeZone, hour: 'numeric', minute: 'numeric', hour12: false }).format(d)
    const b = fmt('en-US', { hour: 'numeric', minute: 'numeric', hour12: false }).format(d)
    return a !== b
  } catch {
    return false
  }
}

/** Roman numerals for chapter markers. */
export function roman(n: number) {
  const map: [number, string][] = [
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ]
  let out = ''
  for (const [v, s] of map) while (n >= v) { out += s; n -= v }
  return out
}
