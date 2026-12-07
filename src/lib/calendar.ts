import type { WeddingConfig, WeddingEvent } from '../config/types'

const DEFAULT_HOURS = 3

const toUtcStamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const endOf = (e: WeddingEvent) => e.end ?? new Date(new Date(e.start).getTime() + DEFAULT_HOURS * 3600_000).toISOString()

function titleFor(e: WeddingEvent, w: WeddingConfig) {
  return `${e.name} · ${w.couple.partnerOne.firstName} & ${w.couple.partnerTwo.firstName}`
}

function detailsFor(e: WeddingEvent, url?: string) {
  return [e.description, e.dressCode ? `Dress code: ${e.dressCode}` : '', url ? `Invitation: ${url}` : '']
    .filter(Boolean)
    .join('\n\n')
}

const invitationUrl = () => (typeof window === 'undefined' ? undefined : window.location.origin + window.location.pathname)

/** Google Calendar "add event" link. */
export function googleCalendarUrl(e: WeddingEvent, w: WeddingConfig) {
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: titleFor(e, w),
    dates: `${toUtcStamp(e.start)}/${toUtcStamp(endOf(e))}`,
    details: detailsFor(e, invitationUrl()),
    location: `${e.venueName}, ${e.address}`,
    ctz: w.timezone,
  })
  return `https://calendar.google.com/calendar/render?${p.toString()}`
}

const icsEscape = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;')

/** Fold long lines as RFC 5545 asks. */
const fold = (line: string) => {
  const out: string[] = []
  let rest = line
  while (rest.length > 74) {
    out.push(rest.slice(0, 74))
    rest = ' ' + rest.slice(74)
  }
  out.push(rest)
  return out.join('\r\n')
}

/** An .ics file with one or more events (Apple Calendar, Outlook, Google import…). */
export function buildIcs(events: WeddingEvent[], w: WeddingConfig) {
  const stamp = toUtcStamp(new Date().toISOString())
  const url = invitationUrl()
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ethereal Luxe//Wedding Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events.flatMap((e) => [
      'BEGIN:VEVENT',
      `UID:${w.id}-${e.id}@invitation`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${toUtcStamp(e.start)}`,
      `DTEND:${toUtcStamp(endOf(e))}`,
      `SUMMARY:${icsEscape(titleFor(e, w))}`,
      `DESCRIPTION:${icsEscape(detailsFor(e, url))}`,
      `LOCATION:${icsEscape(`${e.venueName}, ${e.address}`)}`,
      url ? `URL:${url}` : '',
      'BEGIN:VALARM',
      'TRIGGER:-PT3H',
      'ACTION:DISPLAY',
      `DESCRIPTION:${icsEscape(e.name)}`,
      'END:VALARM',
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
  ].filter(Boolean)
  return lines.map(fold).join('\r\n')
}

export function downloadIcs(events: WeddingEvent[], w: WeddingConfig, filename: string) {
  const blob = new Blob([buildIcs(events, w)], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename.endsWith('.ics') ? filename : `${filename}.ics`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}
