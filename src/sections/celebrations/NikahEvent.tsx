import { motion } from 'motion/react'
import { EASE, VIEWPORT } from '../../lib/motion'
import { ArchFrame } from '../../components/decor/Botanical'
import { Crescent, StarField } from '../../components/decor/Motifs'
import { EightStar, GeometricField, Lantern } from '../../components/decor/IslamicDecor'
import { Reveal } from '../../components/motion/Reveal'
import { EventActions, EventKicker, EventMeta, EventTitle, type EventProps } from './EventParts'

/* ═══════════════ Nikah · deep emerald, a mihrab window with a hanging lantern ═══════════════ */

export function NikahEvent({ event, index }: EventProps) {
  return (
    <article
      id={`event-${event.id}`}
      aria-labelledby={`title-${event.id}`}
      className="on-dark grain-light relative overflow-hidden bg-sage-deep py-28 text-ivory md:py-44"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 text-champagne/[0.06]">
        <GeometricField size={96} />
      </div>

      <div className="container-luxe relative grid items-center gap-16 md:grid-cols-12 md:gap-10">
        {/* the mihrab window */}
        <Reveal y={40} className="relative mx-auto w-[min(78vw,24rem)] md:col-span-5 md:w-full md:max-w-md">
          <div className="relative aspect-[3/4.4]">
            <div className="absolute inset-[14px] overflow-hidden" style={{ clipPath: 'url(#clip-arch)', WebkitClipPath: 'url(#clip-arch)' }}>
              {event.image ? (
                <img
                  src={event.image.src}
                  srcSet={event.image.srcSet}
                  alt={event.image.alt}
                  width={event.image.width}
                  height={event.image.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="relative h-full w-full bg-[linear-gradient(180deg,var(--c-night)_0%,color-mix(in_oklab,var(--c-sage-deep)_70%,var(--c-night))_55%,color-mix(in_oklab,var(--c-gold)_35%,var(--c-sage-deep))_100%)]">
                  <div aria-hidden="true" className="absolute inset-0 text-champagne/10">
                    <GeometricField size={54} />
                  </div>
                  <StarField count={16} seed={5} className="bottom-1/2" />
                  <Crescent className="absolute right-[16%] top-[20%] w-[26%]" />
                  <motion.div
                    className="absolute left-1/2 top-0 w-[24%] -translate-x-1/2"
                    initial={{ y: '-40%' }}
                    whileInView={{ y: '0%' }}
                    viewport={VIEWPORT}
                    transition={{ duration: 2.2, ease: EASE }}
                  >
                    <Lantern drop={110} delay={0.3} className="w-full" />
                  </motion.div>
                  {/* domes on the horizon */}
                  <svg viewBox="0 0 300 80" className="absolute inset-x-0 bottom-0 w-full" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
                    <path
                      d="M0 80V58H40V44Q52 30 64 44V58H92V36Q116 6 140 36V30H146V10L150 2L154 10V30H160V36Q184 6 208 36V58H236V44Q248 30 260 44V58H300V80Z"
                      fill="var(--c-night)"
                      fillOpacity="0.9"
                    />
                  </svg>
                </div>
              )}
            </div>
            <ArchFrame className="absolute inset-0 h-full w-full" tone="champagne" />
          </div>
        </Reveal>

        <div className="md:col-span-6 md:col-start-7">
          <EventKicker index={index} event={event} dark />
          <div id={`title-${event.id}`}>
            <EventTitle event={event} className="mt-6 text-[clamp(4.5rem,15vw,9.5rem)] text-champagne" />
          </div>
          {event.subtitle && (
            <Reveal delay={0.2}>
              <p className="serif-italic mt-3 text-2xl text-ivory/85 md:text-3xl">{event.subtitle}</p>
            </Reveal>
          )}
          <Reveal delay={0.3}>
            <p className="mt-8 max-w-lg text-[0.975rem] leading-[1.85] text-ivory/80">{event.description}</p>
          </Reveal>

          <Reveal delay={0.4} className="relative mt-12 border border-champagne/50 p-7 outline outline-1 -outline-offset-[7px] outline-champagne/25 md:p-10">
            {['-left-4 -top-4', '-right-4 -top-4', '-bottom-4 -left-4', '-bottom-4 -right-4'].map((pos) => (
              <span key={pos} aria-hidden="true" className={`absolute ${pos} block size-8 rounded-full bg-sage-deep p-1 text-champagne`}>
                <EightStar />
              </span>
            ))}
            <EventMeta event={event} dark />
          </Reveal>
          <Reveal delay={0.5}>
            <EventActions event={event} dark className="mt-10" />
          </Reveal>
        </div>
      </div>
    </article>
  )
}
