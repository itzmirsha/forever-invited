import { memo, useRef } from 'react'
import { wedding } from '../config'
import { useCountdown } from '../hooks/useCountdown'
import { useOnScreen } from '../hooks/useOnScreen'
import { dateParts, timeOf } from '../lib/date'
import { isIslamic, isLace, islamicWording } from '../lib/motif'
import { LaceBorder } from '../components/decor/LaceDecor'
import { Crescent, StarField } from '../components/decor/Motifs'
import { GeometricField, Lantern } from '../components/decor/IslamicDecor'
import { Reveal } from '../components/motion/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'

const { timezone, meta, couple } = wedding
const events = [...wedding.events].sort((a, b) => a.start.localeCompare(b.start))
const lastEnd = events.reduce<string | undefined>((acc, e) => {
  const end = e.end ?? e.start
  return !acc || end > acc ? end : acc
}, undefined)
const d = dateParts(wedding.date, timezone, meta.locale)
const names = `${couple.partnerOne.firstName} & ${couple.partnerTwo.firstName}`

/**
 * One digit that rolls to its next value: the new digit drops in while the old one
 * falls away. Pure CSS keyframes — no layout measuring, nothing on the main thread.
 */
function Digit({ d }: { d: string }) {
  const last = useRef(d)
  const old = useRef<string | null>(null)
  if (last.current !== d) {
    old.current = last.current
    last.current = d
  }
  return (
    <span className="relative inline-block overflow-hidden">
      {old.current !== null && (
        <span key={`o${d}`} className="digit-out absolute inset-0">
          {old.current}
        </span>
      )}
      <span key={d} className={`inline-block ${old.current !== null ? 'digit-in' : ''}`}>
        {d}
      </span>
    </span>
  )
}

/** A number that rolls to its next value, digit by digit. */
function Rolling({ value, pad = 2 }: { value: number; pad?: number }) {
  const digits = String(value).padStart(pad, '0').split('')
  return (
    <span className="inline-flex tabular-nums" aria-hidden="true">
      {digits.map((d, i) => (
        <Digit key={digits.length - i} d={d} />
      ))}
    </span>
  )
}

function Unit({ value, label, pad }: { value: number; label: string; pad?: number }) {
  return (
    <div className="flex flex-col items-center">
      <span className="font-display text-[clamp(3.25rem,13vw,8rem)] leading-none text-ivory">
        <Rolling value={value} pad={pad} />
      </span>
      <span className="eyebrow mt-3 text-champagne/80">{label}</span>
    </div>
  )
}

/** Background ornaments — memoised: the clock ticks every second, these never change. */
const CountdownDecor = memo(function CountdownDecor() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {isLace ? (
        <>
          <LaceBorder className="absolute inset-x-0 top-0 h-10 w-full opacity-80 md:h-12" w={900} seed={21} />
          <LaceBorder className="absolute inset-x-0 bottom-0 h-10 w-full opacity-80 md:h-12" w={900} seed={23} flip />
        </>
      ) : isIslamic ? (
        <>
          <div className="absolute inset-0 text-champagne/[0.07] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]">
            <GeometricField size={110} />
          </div>
          <Lantern drop={60} delay={0.2} className="absolute left-[6%] top-0 w-10 md:w-14" />
          <Lantern drop={140} delay={0.8} className="absolute right-[8%] top-0 w-8 md:w-12" />
        </>
      ) : (
        <StarField count={40} seed={11} />
      )}
      <Crescent className="absolute right-[18%] top-[12%] hidden w-16 opacity-70 md:block" />
    </div>
  )
})

/** Counts down to the main ceremony; switches to "today" and then to a thank-you once it has passed. */
export function Countdown() {
  const ref = useRef<HTMLElement>(null)
  // only tick while the section is on screen
  const c = useCountdown(wedding.date, lastEnd, useOnScreen(ref, '100px'))

  const spoken =
    c.status === 'upcoming'
      ? `${c.days} days, ${c.hours} hours and ${c.minutes} minutes to go`
      : c.status === 'today'
        ? 'The celebration is happening today'
        : 'The celebration has taken place'

  return (
    <section ref={ref} id="countdown" aria-labelledby="countdown-title" className="on-dark grain-light relative overflow-hidden bg-night py-28 text-ivory md:py-40">
      <CountdownDecor />

      <div className="container-luxe relative text-center">
        <SectionHeading
          id="countdown-title"
          eyebrow={c.status === 'passed' ? (islamicWording ? 'Alhamdulillah' : 'Thank you') : 'Counting the days'}
          title={c.status === 'passed' ? 'With grateful hearts' : c.status === 'today' ? 'The day is here' : 'Until we meet'}
          align="center"
          dark
        />

        <p className="sr-only" aria-live="off">
          {spoken}
        </p>

        {c.status === 'upcoming' && (
          <Reveal delay={0.3} className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-y-12 md:mt-20 md:grid-cols-4">
            <Unit value={c.days} label={c.days === 1 ? 'Day' : 'Days'} pad={c.days > 99 ? 3 : 2} />
            <Unit value={c.hours} label="Hours" />
            <Unit value={c.minutes} label="Minutes" />
            <Unit value={c.seconds} label="Seconds" />
          </Reveal>
        )}

        {c.status === 'today' && (
          <Reveal delay={0.3} className="mx-auto mt-14 max-w-xl">
            <p className="lede text-ivory/85">
              Today {names} begin their life together. Thank you for being part of it — we hope to see you at {wedding.venue.name}.
            </p>
          </Reveal>
        )}

        {c.status === 'passed' && (
          <Reveal delay={0.3} className="mx-auto mt-14 max-w-xl">
            <p className="lede text-ivory/85">
              {names} were married on {d.weekday}, {d.day} {d.month} {d.year}. Thank you for your love{islamicWording ? ' and duas' : ' and blessings'}.
            </p>
          </Reveal>
        )}

        <Reveal delay={0.45} className="mt-16 flex flex-col items-center gap-3">
          <p className="eyebrow text-champagne">
            <time dateTime={wedding.date}>
              {d.weekday} · {d.day} {d.month} {d.year} · {timeOf(wedding.date, timezone, meta.locale)}
            </time>
          </p>
        </Reveal>
      </div>
    </section>
  )
}
