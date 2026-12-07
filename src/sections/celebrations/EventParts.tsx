import { CalendarDays, Clock, MapPin, Sparkles } from 'lucide-react'
import { motion } from 'motion/react'
import { wedding } from '../../config'
import type { WeddingEvent } from '../../config/types'
import { dateParts, timeOf, visitorInDifferentZone, zoneLabel } from '../../lib/date'
import { searchUrl } from '../../lib/maps'
import { EASE, VIEWPORT } from '../../lib/motion'
import { CalendarLinks } from '../../components/ui/CalendarLinks'
import { SplitText } from '../../components/motion/SplitText'

const { timezone, meta } = wedding

export function eventDate(e: WeddingEvent) {
  const p = dateParts(e.start, timezone, meta.locale)
  return { ...p, label: `${p.weekday}, ${p.day} ${p.month}` }
}

export function eventTime(e: WeddingEvent) {
  const start = timeOf(e.start, timezone, meta.locale)
  return e.end ? `${start} – ${timeOf(e.end, timezone, meta.locale)}` : `From ${start}`
}

/** "I · Wednesday, 10 February" */
export function EventKicker({ index, event, dark, className = '' }: { index: string; event: WeddingEvent; dark?: boolean; className?: string }) {
  return (
    <motion.p
      className={`eyebrow flex items-center gap-4 ${dark ? 'text-champagne' : 'text-gold-deep'} ${className}`}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={VIEWPORT}
      transition={{ duration: 1.2, ease: EASE }}
    >
      <span className="font-display text-base tracking-[0.12em] normal-case italic">{index}</span>
      <span aria-hidden="true" className="h-px w-8 bg-current opacity-60" />
      <time dateTime={event.start}>{eventDate(event).label}</time>
    </motion.p>
  )
}

export function EventTitle({ event, className = '' }: { event: WeddingEvent; className?: string }) {
  return (
    <h3 className={`display ${className}`}>
      <SplitText text={event.name} />
    </h3>
  )
}

interface EventMetaProps {
  event: WeddingEvent
  dark?: boolean
  layout?: 'grid' | 'row'
  className?: string
}

/** Date, time, venue and dress code as a definition list. */
export function EventMeta({ event, dark, layout = 'grid', className = '' }: EventMetaProps) {
  const muted = dark ? 'text-ivory/70' : 'text-ink-soft'
  const icon = `size-4 shrink-0 ${dark ? 'text-champagne' : 'text-gold-deep'}`
  const showZone = visitorInDifferentZone(event.start, timezone)
  const items = [
    { key: 'Date', Icon: CalendarDays, value: eventDate(event).label },
    {
      key: 'Time',
      Icon: Clock,
      value: eventTime(event),
      note: showZone ? `${zoneLabel(event.start, timezone, meta.locale)}, local time` : undefined,
    },
    { key: 'Venue', Icon: MapPin, value: event.venueName, note: event.address },
    ...(event.dressCode ? [{ key: 'Dress code', Icon: Sparkles, value: event.dressCode }] : []),
  ]

  const wrap =
    layout === 'row'
      ? 'flex flex-col gap-7 md:flex-row md:flex-wrap md:justify-center md:gap-0 md:[&>div+div]:border-l md:[&>div]:px-9'
      : 'grid gap-x-10 gap-y-7 sm:grid-cols-2'

  return (
    <dl className={`${wrap} ${dark ? 'md:[&>div]:border-ivory/20' : 'md:[&>div]:border-gold/40'} ${className}`}>
      {items.map(({ key, Icon, value, note }) => (
        <div key={key} className={layout === 'row' ? 'md:max-w-64' : ''}>
          <dt className={`eyebrow flex items-center gap-2 ${layout === 'row' ? 'md:justify-center' : ''} ${muted}`}>
            <Icon aria-hidden="true" className={icon} strokeWidth={1.25} />
            {key}
          </dt>
          <dd className="font-display mt-2 text-xl leading-snug md:text-[1.4rem]">{value}</dd>
          {note && <dd className={`mt-1 text-sm leading-relaxed ${muted}`}>{note}</dd>}
        </div>
      ))}
    </dl>
  )
}

export function EventActions({ event, dark, className = '' }: { event: WeddingEvent; dark?: boolean; className?: string }) {
  const map = event.mapUrl ?? searchUrl(`${event.venueName}, ${event.address}`)
  return (
    <div className={`flex flex-wrap items-center gap-x-8 gap-y-4 ${dark ? 'text-ivory' : 'text-ink'} ${className}`}>
      <CalendarLinks events={[event]} />
      <a className="link-luxe text-sm" href={map} target="_blank" rel="noopener noreferrer">
        <MapPin aria-hidden="true" className="size-4" strokeWidth={1.25} />
        View on map<span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  )
}

export interface EventProps {
  event: WeddingEvent
  index: string
}
