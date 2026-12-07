import { CalendarPlus } from 'lucide-react'
import { wedding } from '../../config'
import type { WeddingEvent } from '../../config/types'
import { downloadIcs, googleCalendarUrl } from '../../lib/calendar'

interface CalendarLinksProps {
  events: WeddingEvent[]
  /** Event used for the Google link (Google adds one event per link). */
  primary?: WeddingEvent
  className?: string
  label?: string
}

/** "Add to calendar": a Google Calendar link plus a downloadable .ics for Apple / Outlook. */
export function CalendarLinks({ events, primary = events[0], className = '', label = 'Add to calendar' }: CalendarLinksProps) {
  const file = events.length > 1 ? `${wedding.id}-celebrations` : `${wedding.id}-${primary.id}`
  return (
    <div className={`flex flex-wrap items-center gap-x-6 gap-y-2 text-sm ${className}`}>
      <span className="eyebrow inline-flex items-center gap-2 opacity-80">
        <CalendarPlus aria-hidden="true" className="size-4" strokeWidth={1.25} />
        {label}
      </span>
      <a className="link-luxe" href={googleCalendarUrl(primary, wedding)} target="_blank" rel="noopener noreferrer">
        Google<span className="sr-only"> Calendar: {primary.name} (opens in a new tab)</span>
      </a>
      <button type="button" className="link-luxe" onClick={() => downloadIcs(events, wedding, file)}>
        Apple · Outlook
        <span className="sr-only"> calendar file{events.length > 1 ? ' with all celebrations' : `: ${primary.name}`}</span>
      </button>
    </div>
  )
}
