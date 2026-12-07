import { motion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { EASE, VIEWPORT } from '../../lib/motion'
import { ArchFrame, BotanicalSpray } from '../../components/decor/Botanical'
import { Crescent, Diya, Mandala, MarigoldStrand, PaisleyBorder, SevenSteps, StarField, StringLights, SunDisc } from '../../components/decor/Motifs'
import { EightStar, Rosette } from '../../components/decor/IslamicDecor'
import { isIslamic, isLace } from '../../lib/motif'
import { LacePosy } from '../../components/decor/LaceDecor'
import { ImageReveal } from '../../components/motion/ImageReveal'
import { Reveal } from '../../components/motion/Reveal'
import { EventActions, EventKicker, EventMeta, EventTitle, type EventProps } from './EventParts'

/* ═══════════════ Mehendi · deep sage, a turning henna mandala ═══════════════ */

export function MehendiEvent({ event, index }: EventProps) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const rotate = useTransform(scrollYProgress, [0, 1], [-30, 40])

  return (
    <article
      ref={ref}
      id={`event-${event.id}`}
      aria-labelledby={`title-${event.id}`}
      className="on-dark grain-light relative overflow-hidden bg-sage-deep py-28 text-ivory md:py-40"
    >
      <motion.div
        aria-hidden="true"
        style={{ rotate }}
        className="will-change-transform pointer-events-none absolute -left-[42vw] top-24 w-[100vw] max-w-[46rem] text-champagne/30 md:-left-[14rem] md:top-1/2 md:-mt-[23rem] md:w-[46rem]"
      >
        <Mandala className="w-full animate-[slow-spin_220s_linear_infinite]" />
      </motion.div>

      <div className="container-luxe relative grid gap-14 md:grid-cols-12">
        {event.image && (
          <div className="md:col-span-4 md:col-start-2">
            <ImageReveal image={event.image} className="aspect-[3/4] rounded-t-full" sizes="(min-width:768px) 30vw, 90vw" />
          </div>
        )}
        <div className="pt-[52vw] md:col-span-6 md:col-start-6 md:pt-0">
          <EventKicker index={index} event={event} dark />
          <div id={`title-${event.id}`}>
            <EventTitle event={event} className="serif-italic mt-6 text-[clamp(4.25rem,15vw,9.5rem)] text-ivory" />
          </div>
          {event.subtitle && (
            <Reveal delay={0.2}>
              <p className="font-display mt-4 text-2xl text-champagne md:text-3xl">{event.subtitle}</p>
            </Reveal>
          )}
          <Reveal delay={0.3}>
            <p className="mt-8 max-w-lg text-[0.975rem] leading-[1.85] text-ivory/80">{event.description}</p>
          </Reveal>
          <Reveal delay={0.4} className="mt-12 border-t border-ivory/20 pt-10">
            <EventMeta event={event} dark />
          </Reveal>
          <Reveal delay={0.5}>
            <EventActions event={event} dark className="mt-10" />
          </Reveal>
        </div>
      </div>

      <PaisleyBorder className="absolute inset-x-0 bottom-3 text-champagne/30" />
    </article>
  )
}

/* ═══════════════ Haldi · turmeric light, swaying marigold strings ═══════════════ */

const STRANDS = [
  { left: '3%', len: 210, deep: false, hideSm: false },
  { left: '9%', len: 140, deep: true, hideSm: false },
  { left: '15%', len: 260, deep: false, hideSm: true },
  { left: '21%', len: 120, deep: true, hideSm: true },
  { left: '79%', len: 150, deep: true, hideSm: true },
  { left: '85%', len: 270, deep: false, hideSm: true },
  { left: '91%', len: 130, deep: true, hideSm: false },
  { left: '97%', len: 220, deep: false, hideSm: false },
]

export function HaldiEvent({ event, index }: EventProps) {
  return (
    <article
      id={`event-${event.id}`}
      aria-labelledby={`title-${event.id}`}
      className="grain relative overflow-hidden bg-[color-mix(in_oklab,var(--c-saffron)_17%,var(--c-ivory))] pb-28 pt-64 md:pb-40 md:pt-56"
    >
      {/* toran */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0">
        <div className="h-px bg-gold-deep/40" />
        {STRANDS.map((s, i) => (
          <motion.div
            key={i}
            className={`absolute top-0 -translate-x-1/2 ${s.hideSm ? 'hidden md:block' : ''}`}
            style={{ left: s.left }}
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            whileInView={{ clipPath: 'inset(0 0 -10% 0)' }}
            viewport={{ once: true }}
            transition={{ duration: 1.6, delay: i * 0.08, ease: EASE }}
          >
            <MarigoldStrand length={s.len} deep={s.deep} delay={i * 0.7} />
          </motion.div>
        ))}
      </div>

      <div className="container-luxe relative flex flex-col items-center text-center">
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[-4rem] w-[min(92vw,36rem)] -translate-x-1/2 md:top-[-7rem]"
          initial={{ opacity: 0, scale: 0.85 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={VIEWPORT}
          transition={{ duration: 2, ease: EASE }}
        >
          <SunDisc className="w-full" />
        </motion.div>

        <EventKicker index={index} event={event} className="relative justify-center" />
        <div id={`title-${event.id}`} className="relative">
          <EventTitle event={event} className="mt-6 text-[clamp(5rem,21vw,13rem)] text-ink" />
        </div>
        {event.subtitle && (
          <Reveal delay={0.2} className="relative">
            <p className="serif-italic mt-2 text-2xl text-gold-deep md:text-3xl">{event.subtitle}</p>
          </Reveal>
        )}
        <Reveal delay={0.3} className="relative">
          <p className="body-copy mx-auto mt-8 max-w-xl">{event.description}</p>
        </Reveal>
        {event.image && (
          <ImageReveal image={event.image} className="relative mt-12 aspect-[16/10] w-full max-w-2xl" sizes="(min-width:768px) 42rem, 90vw" />
        )}
        <Reveal delay={0.4} className="relative mt-14 w-full">
          <EventMeta event={event} layout="row" className="text-ink" />
        </Reveal>
        <Reveal delay={0.5} className="relative">
          <EventActions event={event} className="mt-12 justify-center" />
        </Reveal>
      </div>
    </article>
  )
}

/* ═══════════════ Ceremony · an arched window at dusk, the sacred flame ═══════════════ */

export function CeremonyEvent({ event, index }: EventProps) {
  return (
    <article
      id={`event-${event.id}`}
      aria-labelledby={`title-${event.id}`}
      className="grain relative overflow-hidden bg-paper py-28 md:py-44"
    >
      <div className="container-luxe grid items-center gap-16 md:grid-cols-12 md:gap-10">
        {/* the window */}
        <Reveal y={40} className="relative mx-auto w-[min(80vw,26rem)] md:col-span-5 md:w-full md:max-w-md">
          <div className="relative aspect-[3/4.3]">
            <div
              className="absolute inset-[14px] overflow-hidden"
              style={{ clipPath: 'url(#clip-arch)', WebkitClipPath: 'url(#clip-arch)' }}
            >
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
                <div className="relative h-full w-full bg-[linear-gradient(180deg,color-mix(in_oklab,var(--c-night)_70%,var(--c-wax))_0%,color-mix(in_oklab,var(--c-wax)_60%,var(--c-blush))_62%,var(--c-blush)_100%)]">
                  <StarField count={14} seed={3} className="bottom-1/2" />
                  {/* jasmine strings */}
                  <div aria-hidden="true" className="absolute inset-x-0 top-0 flex justify-around px-[12%]">
                    {[46, 70, 58, 84, 58, 70, 46].map((h, i) => (
                      <span
                        key={i}
                        className="block w-[3px] origin-top"
                        style={{
                          height: `${h}%`,
                          backgroundImage: 'radial-gradient(circle, #FFF8EC 1.2px, transparent 1.6px)',
                          backgroundSize: '3px 9px',
                          animation: `sway ${6 + i * 0.4}s var(--ease-silk) ${-i}s infinite`,
                        }}
                      />
                    ))}
                  </div>
                  <Diya className="absolute bottom-[8%] left-1/2 w-[42%] -translate-x-1/2" />
                </div>
              )}
            </div>
            <ArchFrame className="absolute inset-0 h-full w-full" />
          </div>
        </Reveal>

        <div className="md:col-span-6 md:col-start-7">
          <EventKicker index={index} event={event} />
          <div id={`title-${event.id}`}>
            <EventTitle event={event} className="mt-6 text-[clamp(4rem,13vw,8.5rem)] text-ink" />
          </div>
          {event.subtitle && (
            <Reveal delay={0.2}>
              <p className="serif-italic mt-3 text-2xl text-gold-deep md:text-3xl">{event.subtitle}</p>
            </Reveal>
          )}
          <SevenSteps className="mt-8 w-56 md:w-72" />
          <Reveal delay={0.3}>
            <p className="body-copy mt-8 max-w-lg">{event.description}</p>
          </Reveal>

          {/* the "ticket" */}
          <Reveal delay={0.4} className="relative mt-12 border border-gold/60 p-7 outline outline-1 -outline-offset-[7px] outline-gold/30 md:p-10">
            {['-left-[5px] -top-[5px]', '-right-[5px] -top-[5px]', '-bottom-[5px] -left-[5px]', '-bottom-[5px] -right-[5px]'].map((pos) => (
              <span key={pos} aria-hidden="true" className={`absolute ${pos} size-[9px] rotate-45 border border-gold-deep bg-paper`} />
            ))}
            <EventMeta event={event} className="text-ink" />
          </Reveal>
          <Reveal delay={0.5}>
            <EventActions event={event} className="mt-10" />
          </Reveal>
        </div>
      </div>
    </article>
  )
}

/* ═══════════════ Reception · night sky, festoon lights ═══════════════ */

export function ReceptionEvent({ event, index }: EventProps) {
  return (
    <article
      id={`event-${event.id}`}
      aria-labelledby={`title-${event.id}`}
      className="on-dark grain-light relative overflow-hidden bg-night pb-28 text-ivory md:pb-44"
    >
      <StarField count={30} seed={11} />
      <Crescent className="pointer-events-none absolute right-[6%] top-28 w-24 md:right-[10%] md:top-40 md:w-36" />
      <StringLights />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(ellipse_60%_80%_at_50%_100%,color-mix(in_oklab,var(--c-wax)_35%,transparent),transparent_70%)]"
      />

      <div className="container-luxe relative flex flex-col items-center pt-16 text-center md:pt-20">
        <EventKicker index={index} event={event} dark className="justify-center" />
        <div id={`title-${event.id}`}>
          <EventTitle event={event} className="mt-6 text-[clamp(4rem,16vw,11rem)] text-champagne" />
        </div>
        {event.subtitle && (
          <Reveal delay={0.2}>
            <p className="serif-italic mt-3 text-2xl text-ivory/85 md:text-3xl">{event.subtitle}</p>
          </Reveal>
        )}
        <Reveal delay={0.3}>
          <p className="mx-auto mt-8 max-w-xl text-[0.975rem] leading-[1.85] text-ivory/75">{event.description}</p>
        </Reveal>
        {event.image && (
          <ImageReveal image={event.image} className="mt-12 aspect-[16/9] w-full max-w-3xl" sizes="(min-width:768px) 48rem, 90vw" />
        )}
        <Reveal delay={0.4} className="mt-14 w-full">
          <EventMeta event={event} layout="row" dark />
        </Reveal>
        <Reveal delay={0.5}>
          <EventActions event={event} dark className="mt-12 justify-center" />
        </Reveal>
      </div>
    </article>
  )
}

/* ═══════════════ Any other celebration · editorial split ═══════════════ */

export function CustomEvent({ event, index }: EventProps) {
  return (
    <article id={`event-${event.id}`} aria-labelledby={`title-${event.id}`} className="relative overflow-hidden py-28 md:py-40">
      {isLace ? (
        <LacePosy seed={9} className="pointer-events-none absolute -bottom-16 -left-16 w-[min(56vw,20rem)] opacity-80" />
      ) : isIslamic ? (
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-24 w-[min(70vw,26rem)] text-gold/30">
          <Rosette />
        </div>
      ) : (
        <BotanicalSpray seed={41} tone="blush" className="pointer-events-none absolute -bottom-6 -left-10 w-[min(60vw,24rem)] opacity-80" />
      )}
      <div className="container-luxe grid gap-12 md:grid-cols-12">
        <div className="md:col-span-4">
          {isLace ? (
            <div aria-hidden="true" className="relative w-[clamp(7rem,22vw,12rem)]">
              <LacePosy seed={4} className="w-full" />
              <span className="display serif-italic absolute inset-0 grid place-items-center text-[clamp(2rem,6vw,3.5rem)] text-gold-deep">{index}</span>
            </div>
          ) : isIslamic ? (
            <div aria-hidden="true" className="relative w-[clamp(7rem,22vw,13rem)] text-gold/70">
              <EightStar />
              <span className="display serif-italic absolute inset-0 grid place-items-center text-[clamp(2.5rem,7vw,4.5rem)] text-gold-deep">{index}</span>
            </div>
          ) : (
            <span aria-hidden="true" className="display serif-italic block text-[clamp(7rem,22vw,15rem)] text-blush">
              {index}
            </span>
          )}
          {event.image && <ImageReveal image={event.image} className="mt-6 aspect-[4/5] w-full" sizes="(min-width:768px) 30vw, 90vw" />}
        </div>
        <div className="md:col-span-7 md:col-start-6 md:pt-12">
          <EventKicker index={index} event={event} />
          <div id={`title-${event.id}`}>
            <EventTitle event={event} className="mt-6 text-[clamp(4rem,13vw,8.5rem)] text-ink" />
          </div>
          {event.subtitle && (
            <Reveal delay={0.2}>
              <p className="serif-italic mt-3 text-2xl text-gold-deep md:text-3xl">{event.subtitle}</p>
            </Reveal>
          )}
          <Reveal delay={0.3}>
            <p className="body-copy mt-8 max-w-lg">{event.description}</p>
          </Reveal>
          <Reveal delay={0.4} className="mt-12 border-t border-gold/40 pt-10">
            <EventMeta event={event} className="text-ink" />
          </Reveal>
          <Reveal delay={0.5}>
            <EventActions event={event} className="mt-10" />
          </Reveal>
        </div>
      </div>
    </article>
  )
}
