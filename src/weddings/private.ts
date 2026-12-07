/**
 * Private wedding details, read from `.env` (git-ignored) — never committed.
 * See `.env.example` for every variable. Missing values fall back to neutral placeholders.
 */
export type Env = Record<string, string | undefined>

export function privateDetails(env: Env) {
  const v = (key: string, fallback: string) => env[key]?.trim() || fallback
  const one = v('VITE_PARTNER_ONE', 'Partner One')
  const two = v('VITE_PARTNER_TWO', 'Partner Two')
  const venueName = v('VITE_VENUE_NAME', 'The Venue')
  const city = v('VITE_VENUE_CITY', 'Your City')
  return {
    one,
    two,
    names: `${one} & ${two}`,
    initials: [one[0], two[0]] as [string, string],
    /** ISO date-time with offset, e.g. 2026-12-28T11:00:00+05:30 */
    start: v('VITE_WEDDING_START', '2030-01-01T11:00:00+05:30'),
    end: v('VITE_WEDDING_END', '2030-01-01T16:00:00+05:30'),
    dateLabel: v('VITE_WEDDING_DATE_LABEL', '1 January 2030'),
    venueName,
    city,
    lat: Number(v('VITE_VENUE_LAT', '0')),
    lng: Number(v('VITE_VENUE_LNG', '0')),
    phone: env.VITE_RSVP_WHATSAPP?.trim() || undefined,
  }
}
