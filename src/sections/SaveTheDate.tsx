import { Hand } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { wedding } from '../config'
import { dateParts, timeOf } from '../lib/date'
import { EASE, VIEWPORT } from '../lib/motion'
import { isIslamic, isLace } from '../lib/motif'
import { seeded } from '../decor/geometry'
import { FloralSpray } from '../components/decor/Florals'
import { GeometricField } from '../components/decor/IslamicDecor'
import { Reveal } from '../components/motion/Reveal'
import { ScratchCard } from '../components/ui/ScratchCard'
import { SectionHeading } from '../components/ui/SectionHeading'
import './veil/lace.css'

const { timezone, meta, couple } = wedding
const d = dateParts(wedding.date, timezone, meta.locale)

const CARDS = [
  { key: 'day', label: 'Day', value: d.day, small: d.weekday },
  { key: 'month', label: 'Month', value: d.month.slice(0, 3), small: d.month },
  { key: 'year', label: 'Year', value: d.year, small: '' },
]

/** Petals and gold flakes bursting out when the last circle is revealed. */
function Burst() {
  const bits = useMemo(() => {
    const rnd = seeded(42)
    return Array.from({ length: 36 }, (_, i) => {
      const a = rnd() * Math.PI * 2
      const dist = 90 + rnd() * 220
      return {
        x: Math.cos(a) * dist,
        y: Math.sin(a) * dist * 0.7 - 40,
        r: rnd() * 540 - 270,
        s: 0.6 + rnd() * 0.9,
        petal: i % 3 !== 0,
        delay: rnd() * 0.15,
      }
    })
  }, [])
  return (
    <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-20">
      {bits.map((b, i) => (
        <motion.span
          key={i}
          className={`absolute block ${b.petal ? 'h-3 w-2 rounded-[60%_60%_60%_60%/80%_80%_30%_30%] bg-blush shadow-[inset_0_-1px_2px_rgba(0,0,0,.08)]' : 'size-1.5 rotate-45 bg-gold'}`}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0, rotate: 0 }}
          animate={{ x: b.x, y: [0, b.y, b.y + 160], opacity: [1, 1, 0], scale: b.s, rotate: b.r }}
          transition={{ duration: 2.4, delay: b.delay, ease: [0.2, 0.7, 0.4, 1], times: [0, 0.45, 1] }}
        />
      ))}
    </div>
  )
}

/**
 * "Save the date" — three foil circles to scratch: the day, the month, the year.
 * When all three are uncovered, petals burst out and the full details appear.
 */
export function SaveTheDate() {
  const [done, setDone] = useState<Record<string, boolean>>({})
  const [forced, setForced] = useState(false)
  const [touched, setTouched] = useState(false)
  const all = CARDS.every((c) => done[c.key])

  return (
    <section
      id="save-the-date"
      aria-labelledby="save-title"
      className={`relative overflow-hidden pb-48 pt-24 text-center md:pb-56 md:pt-36 ${isLace ? 'satin-ground' : 'grain bg-paper'}`}
    >
      {isIslamic && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 text-gold/[0.1] [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_75%)]">
          <GeometricField size={80} />
        </div>
      )}
      <FloralSpray variant="corner" seed={11} className="pointer-events-none absolute -bottom-4 -left-6 w-[min(44vw,17rem)]" />
      <FloralSpray variant="corner" seed={23} className="pointer-events-none absolute -bottom-4 -right-6 w-[min(44vw,17rem)]" flip />

      <div className="container-luxe relative">
        <SectionHeading id="save-title" eyebrow="Save the date" title="Scratch to reveal" intro="Scratch the three circles to discover our wedding day." align="center" />

        <div className="relative mx-auto mt-14 flex max-w-3xl items-start justify-center gap-[clamp(0.75rem,4vw,2.75rem)] md:mt-20">
          {CARDS.map((c, i) => (
            <Reveal key={c.key} delay={0.15 * i} className="flex flex-col items-center">
              <div className="relative">
                {/* ornamental mount around each circle */}
                <motion.span
                  aria-hidden="true"
                  className="absolute -inset-[9px] rounded-full border border-gold/70"
                  initial={{ scale: 0.6, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={VIEWPORT}
                  transition={{ duration: 1.2, delay: 0.2 + i * 0.15, ease: EASE }}
                />
                <span aria-hidden="true" className="absolute -inset-[15px] rounded-full border border-dashed border-gold/40" />
                <ScratchCard
                  className="size-[clamp(5.75rem,25vw,10rem)] bg-ivory shadow-[0_18px_40px_-20px_rgba(60,40,10,.5)]"
                  label="Scratch"
                  seed={i + 1}
                  revealed={forced}
                  onReveal={() => {
                    setTouched(true)
                    setDone((p) => ({ ...p, [c.key]: true }))
                  }}
                >
                  <span className="flex flex-col items-center">
                    <span className="font-display text-[clamp(2rem,9vw,3.6rem)] leading-none text-ink">{c.value}</span>
                    {c.small && <span className="eyebrow mt-1 text-[0.5rem] text-gold-deep md:text-[0.6rem]">{c.small}</span>}
                  </span>
                </ScratchCard>
                {i === 0 && !touched && !forced && (
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 text-ink/70"
                    animate={{ x: [-24, 18, -14, 22, -24], y: [-10, 4, 14, -2, -10], rotate: [-12, 8, -6, 10, -12] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <Hand className="size-7 drop-shadow-[0_2px_3px_rgba(255,255,255,.8)]" strokeWidth={1.4} />
                  </motion.span>
                )}
              </div>
              <span className="eyebrow mt-6 text-ink-soft">{c.label}</span>
            </Reveal>
          ))}
          <AnimatePresence>{all && <Burst />}</AnimatePresence>
        </div>

        <p className="sr-only">
          The wedding date is {d.weekday}, {d.day} {d.month} {d.year}.
        </p>

        {!all && (
          <button type="button" className="link-luxe mt-10 text-sm text-ink-soft" onClick={() => setForced(true)}>
            Reveal the date
          </button>
        )}

        <AnimatePresence>
          {all && (
            <motion.div
              className="mt-12 flex flex-col items-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: 0.5, ease: EASE }}
            >
              <p className="script text-[clamp(2.5rem,9vw,4rem)] leading-tight text-gold">See you there!</p>
              <p className="font-display mt-3 text-[clamp(1.3rem,4.6vw,1.75rem)] text-ink">
                {d.weekday}, {d.day} {d.month} {d.year}
              </p>
              <p className="eyebrow mt-3 text-ink-soft">{timeOf(wedding.date, timezone, meta.locale)} onwards</p>
              <p className="sr-only">
                The wedding of {couple.partnerOne.firstName} and {couple.partnerTwo.firstName}.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
