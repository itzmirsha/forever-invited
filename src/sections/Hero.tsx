import { motion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { wedding } from '../config'
import { useInvitation } from '../context/InvitationContext'
import { dateParts } from '../lib/date'
import { EASE } from '../lib/motion'
import { ArchFrame, BotanicalSpray } from '../components/decor/Botanical'
import { PetalField } from '../components/decor/PetalField'
import { FloralSpray } from '../components/decor/Florals'
import { Blessing, GeometricField, Lantern, Rosette } from '../components/decor/IslamicDecor'
import { isIslamic } from '../lib/motif'
import { SplitText } from '../components/motion/SplitText'

const { couple, invitation, timezone, meta, locationLabel } = wedding
const d = dateParts(wedding.date, timezone, meta.locale)

function Diamond() {
  return <span aria-hidden="true" className="inline-block size-1.5 rotate-45 border border-gold" />
}

/**
 * The first view after the envelope: names set as large editorial type,
 * framed by an arch and growing botanicals, with layered parallax on scroll.
 */
export function Hero() {
  const { opened } = useInvitation()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })

  const yNames = useTransform(scrollYProgress, [0, 1], [0, 140])
  const yArch = useTransform(scrollYProgress, [0, 1], [0, 70])
  const sArch = useTransform(scrollYProgress, [0, 1], [1, 1.08])
  const ySprayLow = useTransform(scrollYProgress, [0, 1], [0, -110])
  const ySprayHigh = useTransform(scrollYProgress, [0, 1], [0, 200])
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0])

  const show = (delay: number) => ({
    initial: { opacity: 0, y: 14 },
    animate: opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 },
    transition: { duration: 1.4, delay, ease: EASE },
  })

  return (
    <section
      ref={ref}
      id="hero"
      tabIndex={-1}
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-[var(--gutter)] pt-[calc(var(--safe-top)+6.5rem)] pb-36 text-center focus:outline-none"
    >
      {/* Layer 0 · warm light */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_70%_55%_at_50%_44%,color-mix(in_oklab,var(--c-blush)_55%,transparent),transparent_70%)]"
      />

      {/* Layer 2 · ornament (botanical sprays, or lanterns & a geometric rosette) */}
      {isIslamic ? (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-20 text-gold/[0.09] [mask-image:radial-gradient(ellipse_60%_55%_at_50%_45%,transparent_35%,#000_90%)]"
          >
            <GeometricField />
          </div>
          <motion.div aria-hidden="true" style={{ y: ySprayHigh }} className="will-change-transform pointer-events-none absolute left-[5%] top-0 -z-10 flex gap-6 md:left-[9%] md:gap-10">
            <motion.div initial={{ y: -180 }} animate={opened ? { y: 0 } : {}} transition={{ duration: 2, delay: 0.5, ease: EASE }}>
              <Lantern drop={36} delay={0.2} className="w-9 md:w-14" />
            </motion.div>
            <motion.div className="hidden md:block" initial={{ y: -260 }} animate={opened ? { y: 0 } : {}} transition={{ duration: 2.2, delay: 0.7, ease: EASE }}>
              <Lantern drop={120} delay={1.1} className="w-10" />
            </motion.div>
          </motion.div>
          <motion.div aria-hidden="true" style={{ y: ySprayHigh }} className="will-change-transform pointer-events-none absolute right-[5%] top-0 -z-10 flex gap-6 md:right-[9%] md:gap-10">
            <motion.div className="hidden md:block" initial={{ y: -260 }} animate={opened ? { y: 0 } : {}} transition={{ duration: 2.2, delay: 0.8, ease: EASE }}>
              <Lantern drop={90} delay={1.6} className="w-10" />
            </motion.div>
            <motion.div initial={{ y: -200 }} animate={opened ? { y: 0 } : {}} transition={{ duration: 2, delay: 0.6, ease: EASE }}>
              <Lantern drop={64} delay={0.7} className="w-9 md:w-14" />
            </motion.div>
          </motion.div>
          <motion.div
            aria-hidden="true"
            style={{ y: ySprayLow }}
            className="will-change-transform pointer-events-none absolute -bottom-[22vmin] -left-[22vmin] -z-10 w-[62vmin] max-w-[34rem] text-gold/40"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={opened ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 2.4, delay: 0.5, ease: EASE }}
          >
            <Rosette />
          </motion.div>
          <motion.div
            aria-hidden="true"
            style={{ y: ySprayLow }}
            className="will-change-transform pointer-events-none absolute -bottom-[16vmin] -right-[16vmin] -z-10 hidden w-[44vmin] max-w-[24rem] text-gold/30 md:block"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={opened ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 2.4, delay: 0.8, ease: EASE }}
          >
            <Rosette />
          </motion.div>
        </>
      ) : (
        <>
          <motion.div aria-hidden="true" style={{ y: ySprayLow }} className="will-change-transform pointer-events-none absolute -bottom-8 -left-10 -z-10 w-[min(62vw,27rem)]">
            <BotanicalSpray play={opened} seed={2} delay={0.4} className="w-full" />
          </motion.div>
          <motion.div aria-hidden="true" style={{ y: ySprayHigh }} className="will-change-transform pointer-events-none absolute -right-12 top-16 -z-10 w-[min(50vw,22rem)] rotate-180">
            <BotanicalSpray play={opened} seed={6} tone="gold" delay={0.7} className="w-full" />
          </motion.div>
          <motion.div
            aria-hidden="true"
            style={{ y: ySprayLow }}
            className="will-change-transform pointer-events-none absolute -bottom-10 -right-6 -z-10 hidden w-[min(30vw,15rem)] -scale-x-100 md:block"
          >
            <BotanicalSpray play={opened} seed={14} tone="blush" delay={0.9} className="w-full" />
          </motion.div>

        </>
      )}

      {isIslamic && (
        <>
          <motion.div aria-hidden="true" style={{ y: ySprayLow }} className="will-change-transform pointer-events-none absolute -bottom-4 -left-6 -z-10 w-[min(50vw,22rem)]">
            <FloralSpray play={opened} delay={0.6} seed={3} className="w-full" />
          </motion.div>
          <motion.div aria-hidden="true" style={{ y: ySprayLow }} className="will-change-transform pointer-events-none absolute -bottom-4 -right-6 -z-10 w-[min(42vw,19rem)]">
            <FloralSpray play={opened} delay={0.9} seed={19} flip className="w-full" />
          </motion.div>
        </>
      )}
      <PetalField density={14} className="-z-10" />

      {invitation.blessing && (
        <motion.div {...show(0.05)} className="mb-6 md:mb-8">
          <Blessing {...invitation.blessing} className="text-[clamp(1.75rem,7vw,2.9rem)] leading-none text-gold-deep" />
        </motion.div>
      )}
      <div className="relative flex flex-col items-center">
        {/* Layer 1 · arch, anchored just beneath the eyebrow */}
        <motion.div
          aria-hidden="true"
          style={{ y: yArch, scale: sArch }}
          className="will-change-transform pointer-events-none absolute left-1/2 top-[2.1rem] -z-10 h-[min(84svh,52rem)] w-[min(88vw,36rem)] -translate-x-1/2 md:top-[2.5rem]"
        >
          <motion.div
            className="h-full w-full"
            initial={{ opacity: 0, clipPath: 'inset(100% 0 0 0)' }}
            animate={opened ? { opacity: 0.75, clipPath: 'inset(0% 0 0 0)' } : {}}
            transition={{ duration: 2.2, delay: 0.1, ease: EASE }}
          >
            <ArchFrame className="h-full w-full" />
          </motion.div>
        </motion.div>

        {/* Layer 3 · type */}
        <motion.div style={{ y: yNames, opacity: fade }} className="will-change-transform relative flex flex-col items-center">
        <motion.p {...show(0.15)} className="eyebrow text-gold-deep">
          {invitation.eyebrow}
        </motion.p>

        <h1 id="hero-title" className="display mt-6 flex flex-col items-center text-ink md:mt-8">
          <SplitText
            text={couple.partnerOne.firstName}
            play={opened}
            delay={0.3}
            stagger={0.06}
            duration={1.5}
            className="block text-[clamp(4.25rem,19vw,12.5rem)] md:-translate-x-[14%]"
          />
          <motion.span
            aria-hidden="true"
            className="script -my-[0.22em] block text-[clamp(4.75rem,19vw,11.5rem)] leading-none text-gold"
            initial={{ opacity: 0, scale: 0.7, rotate: -10 }}
            animate={opened ? { opacity: 1, scale: 1, rotate: 0 } : {}}
            transition={{ duration: 1.8, delay: 0.75, ease: EASE }}
          >
            &amp;
          </motion.span>
          <span className="sr-only"> and </span>
          <SplitText
            text={couple.partnerTwo.firstName}
            play={opened}
            delay={0.85}
            stagger={0.06}
            duration={1.5}
            className="block text-[clamp(4.25rem,19vw,12.5rem)] md:translate-x-[14%]"
          />
        </h1>

        <motion.div
          aria-hidden="true"
          className="mt-8 flex items-center gap-3 md:mt-10"
          initial={{ opacity: 0, scaleX: 0.3 }}
          animate={opened ? { opacity: 1, scaleX: 1 } : {}}
          transition={{ duration: 1.6, delay: 1.35, ease: EASE }}
        >
          <span className="h-px w-16 bg-gold/70 md:w-24" />
          <Diamond />
          <span className="h-px w-16 bg-gold/70 md:w-24" />
        </motion.div>

        <motion.p {...show(1.5)} className="serif-italic mt-7 max-w-md text-[clamp(1.15rem,3.6vw,1.5rem)] leading-relaxed text-ink-soft md:max-w-xl">
          {invitation.message}
        </motion.p>

        <motion.div {...show(1.75)} className="mt-9 flex flex-col items-center gap-3 md:flex-row md:gap-6">
          <span className="eyebrow text-ink-soft">{d.weekday}</span>
          <span className="hidden md:inline-flex">
            <Diamond />
          </span>
          <time dateTime={wedding.date} className="font-display text-[clamp(1.6rem,5vw,2.25rem)] leading-none text-ink">
            {d.day} {d.month} {d.year}
          </time>
          <span className="hidden md:inline-flex">
            <Diamond />
          </span>
          <span className="eyebrow text-ink-soft">{locationLabel}</span>
        </motion.div>
        </motion.div>
      </div>

      {/* Scroll cue */}
      <motion.a
        href="#story"
        initial={{ opacity: 0 }}
        animate={opened ? { opacity: 1 } : {}}
        transition={{ duration: 1.2, delay: 2.4 }}
        className="group absolute bottom-[calc(var(--safe-bottom)+1.25rem)] left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 p-2 text-ink-soft"
        aria-label="Scroll to our story"
      >
        <span className="eyebrow text-[0.625rem]">Scroll</span>
        <span className="relative block h-14 w-px overflow-hidden bg-ink/15">
          <span className="absolute inset-x-0 top-0 block h-1/2 animate-[drift-down_2.4s_var(--ease-silk)_infinite] bg-gold-deep" />
        </span>
      </motion.a>
    </section>
  )
}
