import { motion } from 'motion/react'
import type { ComponentType } from 'react'
import { wedding } from '../../config'
import type { EventStyle } from '../../config/types'
import { roman } from '../../lib/date'
import { EASE, VIEWPORT } from '../../lib/motion'
import { CalendarLinks } from '../../components/ui/CalendarLinks'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { eventDate, eventTime, type EventProps } from './EventParts'
import { NikahEvent } from './NikahEvent'
import { WeddingEvent } from './WeddingEvent'
import { CeremonyEvent, CustomEvent, HaldiEvent, MehendiEvent, ReceptionEvent } from './Treatments'

/** One visual treatment per kind of celebration. */
const TREATMENTS: Record<EventStyle, ComponentType<EventProps>> = {
  mehendi: MehendiEvent,
  haldi: HaldiEvent,
  ceremony: CeremonyEvent,
  nikah: NikahEvent,
  wedding: WeddingEvent,
  reception: ReceptionEvent,
  custom: CustomEvent,
}

const WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight']

function intro() {
  const events = wedding.events
  const days = new Set(events.map((e) => eventDate(e).label)).size
  const n = WORDS[events.length] ?? String(events.length)
  if (days === 1) {
    const d = eventDate(events[0])
    return `${n} ${events.length === 1 ? 'gathering' : 'gatherings'} on ${d.weekday}, ${d.day} ${d.month} — at ${wedding.venue.name}.`
  }
  return `${n} celebrations across ${WORDS[days]?.toLowerCase() ?? days} days in ${wedding.venue.city}.`
}

/** The programme: an order-of-events list, then each celebration in its own composition. */
export function Celebrations() {
  const events = [...wedding.events].sort((a, b) => a.start.localeCompare(b.start))
  if (!events.length) return null

  // A single celebration needs no programme — its own screen says it all.
  if (events.length === 1) {
    const Treatment = TREATMENTS[events[0].style] ?? CustomEvent
    return (
      <section id="celebrations" aria-label={events[0].name}>
        <Treatment event={events[0]} index={roman(1)} />
      </section>
    )
  }

  return (
    <section id="celebrations" aria-labelledby="celebrations-title">
      <div className="container-luxe py-24 md:py-36">
        <SectionHeading id="celebrations-title" eyebrow="Save the dates" title="The Celebrations" intro={intro()} align="center" />

        {/* order of events, like the programme slip inside a printed invitation */}
        <ol className="mx-auto mt-16 max-w-3xl border-t border-gold/40 md:mt-20">
          {events.map((e, i) => (
            <motion.li
              key={e.id}
              className="border-b border-gold/40"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 1, delay: i * 0.08, ease: EASE }}
            >
              <a
                href={`#event-${e.id}`}
                className="group grid grid-cols-[2.5rem_1fr] items-baseline gap-x-4 gap-y-1 py-6 md:grid-cols-[3.5rem_1fr_auto] md:py-7"
              >
                <span className="font-display text-lg italic text-gold-deep">{roman(i + 1)}</span>
                <span className="font-display text-[clamp(1.9rem,5vw,2.75rem)] leading-none text-ink transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:translate-x-2">
                  {e.name}
                </span>
                <span className="eyebrow col-start-2 text-ink-soft md:col-start-3 md:text-right">
                  {eventDate(e).label} · {eventTime(e)}
                </span>
              </a>
            </motion.li>
          ))}
        </ol>

        <CalendarLinks
          events={events}
          primary={events.find((e) => e.start === wedding.date) ?? events[0]}
          label={events.length > 1 ? 'Save all dates' : 'Save the date'}
          className="mt-10 justify-center text-ink"
        />
      </div>

      {events.map((e, i) => {
        const Treatment = TREATMENTS[e.style] ?? CustomEvent
        return <Treatment key={e.id} event={e} index={roman(i + 1)} />
      })}
    </section>
  )
}
