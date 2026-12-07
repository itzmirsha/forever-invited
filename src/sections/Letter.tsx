import { motion } from 'motion/react'
import { wedding } from '../config'
import type { Person } from '../config/types'
import { dateParts, timeOf } from '../lib/date'
import { EASE, VIEWPORT } from '../lib/motion'
import { isIslamic, isLace } from '../lib/motif'
import { LaceBorder, LacePosy } from '../components/decor/LaceDecor'
import { Ornament } from '../components/decor/Botanical'
import { FloralSpray } from '../components/decor/Florals'
import { EightStar, GeometricField } from '../components/decor/IslamicDecor'
import { Reveal } from '../components/motion/Reveal'
import { SplitText } from '../components/motion/SplitText'

const { couple, invitation, timezone, meta } = wedding
const d = dateParts(wedding.date, timezone, meta.locale)

function Name({ person }: { person: Person }) {
  return (
    <div>
      <h3 className="display text-[clamp(3.5rem,13vw,6.25rem)] text-ink">
        <SplitText text={person.firstName} />
      </h3>
      {person.parentage && (
        <Reveal delay={0.2}>
          <p className="serif-italic mt-2 text-lg text-ink-soft md:text-xl">{person.parentage}</p>
        </Reveal>
      )}
    </div>
  )
}

/**
 * The formal invitation, set like the inside of a printed card: an arched
 * (mihrab) frame holding the verse, the hosts' wording and the couple's names.
 * Rendered only when the config provides `invitation.letter`.
 */
export function Letter() {
  const letter = invitation.letter
  if (!letter) return null

  return (
    <section id="invitation" aria-labelledby="invitation-title" className="grain relative overflow-hidden bg-paper py-24 md:py-36">
      {isIslamic && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 text-gold/[0.12]">
          <GeometricField size={88} />
        </div>
      )}

      <div className="container-luxe relative">
        <h2 id="invitation-title" className="sr-only">
          The invitation
        </h2>

        <motion.div
          className="relative mx-auto max-w-2xl"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 1.4, ease: EASE }}
        >
          <FloralSpray seed={29} className="pointer-events-none absolute -left-6 -top-16 z-10 w-28 sm:-left-14 sm:w-40" />
          <FloralSpray seed={31} flip className="pointer-events-none absolute -bottom-10 -right-8 z-10 w-36 sm:-right-16 sm:w-48" />
          {/* arched crown of the card */}
          <svg viewBox="0 0 400 130" preserveAspectRatio="none" className="block h-[clamp(6rem,22vw,9rem)] w-full" aria-hidden="true">
            <path d="M0 131V96C0 60 150 44 200 2C250 44 400 60 400 96V131Z" fill="var(--c-ivory)" />
            <path d="M0.5 131V96C0.5 60 150 44 200 2C250 44 399.5 60 399.5 96V131" fill="none" stroke="var(--c-gold)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
            <path d="M10 131V100C10 68 156 54 200 16C244 54 390 68 390 100V131" fill="none" stroke="var(--c-gold)" strokeOpacity="0.5" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="pointer-events-none absolute left-1/2 top-[clamp(2.6rem,9vw,3.8rem)] w-9 -translate-x-1/2 text-gold md:w-11" aria-hidden="true">
            {isLace ? <LacePosy seed={2} className="-mt-3 w-full scale-[1.35]" /> : isIslamic ? <EightStar /> : <span className="mx-auto block size-3 rotate-45 border border-gold" />}
          </div>

          {/* body of the card */}
          <div className="relative -mt-px border-x border-b border-gold bg-ivory px-6 pb-14 pt-4 text-center shadow-[0_40px_80px_-50px_rgba(40,30,10,.45)] sm:px-12 md:px-16 md:pb-20">
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-[10px] bottom-[10px] top-0 border-x border-b border-gold/50" />
            {isLace && <LaceBorder className="pointer-events-none absolute inset-x-0 -bottom-[22px] h-11 w-full" w={600} seed={13} />}

            {invitation.verse && (
              <Reveal>
                <figure className="mx-auto max-w-lg">
                  <blockquote className="serif-italic text-[clamp(1.2rem,3.6vw,1.6rem)] leading-relaxed text-ink">
                    “{invitation.verse.text}”
                  </blockquote>
                  <figcaption className="eyebrow mt-4 text-gold-deep">{invitation.verse.source}</figcaption>
                </figure>
              </Reveal>
            )}

            <Ornament className="mx-auto my-10 md:my-12" />

            {letter.from && (
              <Reveal>
                <p className="serif-italic text-xl text-ink-soft md:text-2xl">{letter.from}</p>
              </Reveal>
            )}
            <Reveal delay={0.1}>
              <p className="body-copy mx-auto mt-4 max-w-md">{letter.before}</p>
            </Reveal>

            <div className="mt-10 flex flex-col items-center gap-2">
              <Name person={couple.partnerOne} />
              <motion.span
                aria-hidden="true"
                className="script my-1 text-[clamp(3rem,10vw,4.5rem)] leading-none text-gold"
                initial={{ opacity: 0, scale: 0.7 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={VIEWPORT}
                transition={{ duration: 1.4, delay: 0.3, ease: EASE }}
              >
                &amp;
              </motion.span>
              <span className="sr-only">and</span>
              <Name person={couple.partnerTwo} />
            </div>

            <Reveal delay={0.15} className="mt-12">
              <p className="eyebrow text-gold-deep">{d.weekday}</p>
              <p className="font-display mt-3 text-[clamp(1.8rem,6vw,2.6rem)] leading-none text-ink">
                <time dateTime={wedding.date}>
                  {d.day} {d.month} {d.year}
                </time>
              </p>
              <p className="eyebrow mt-3 text-ink-soft">{timeOf(wedding.date, timezone, meta.locale)}</p>
              <p className="body-copy mx-auto mt-6 max-w-md">{letter.after}</p>
            </Reveal>

            {letter.closing && (
              <Reveal delay={0.2}>
                <p className="serif-italic mx-auto mt-10 max-w-md text-xl text-gold-deep md:text-2xl">{letter.closing}</p>
              </Reveal>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
