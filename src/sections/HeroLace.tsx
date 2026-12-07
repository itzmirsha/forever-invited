import { motion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { wedding } from '../config'
import { useInvitation } from '../context/InvitationContext'
import { dateParts } from '../lib/date'
import { EASE } from '../lib/motion'
import { Blessing } from '../components/decor/IslamicDecor'
import { LaceArch, SatinBow } from '../components/decor/LaceDecor'
import { PetalField } from '../components/decor/PetalField'
import { FloralSpray } from '../components/decor/Florals'
import { SplitText } from '../components/motion/SplitText'
import './veil/lace.css'

const { couple, invitation, timezone, meta, locationLabel } = wedding
const d = dateParts(wedding.date, timezone, meta.locale)

/**
 * Hero for the lace design: the same embroidered arch the veil opened onto, the
 * parted curtains tied back at the sides, and the invitation set inside the arch.
 */
export function HeroLace() {
  const { opened } = useInvitation()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const yText = useTransform(scrollYProgress, [0, 1], [0, 120])
  const yArch = useTransform(scrollYProgress, [0, 1], [0, 50])
  const yDrape = useTransform(scrollYProgress, [0, 1], [0, -60])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  const show = (delay: number) => ({
    initial: { opacity: 0, y: 12 },
    animate: opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 },
    transition: { duration: 1.3, delay, ease: EASE },
  })

  return (
    <section
      ref={ref}
      id="hero"
      tabIndex={-1}
      aria-labelledby="hero-title"
      className="lace-stage satin-ground relative isolate min-h-[100svh] overflow-hidden text-center focus:outline-none"
    >
      <motion.div aria-hidden="true" style={{ y: yArch }} className="will-change-transform lace-arch-slot -z-10">
        <LaceArch className="lace-arch-tall" w={400} h={1000} seed={7} />
        <LaceArch className="lace-arch-wide" w={400} h={760} seed={7} />
      </motion.div>

      <PetalField density={6} colors={['#ffffff', '#f6eee4', '#efe2d6']} className="-z-10 opacity-70" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-3 left-0 w-[min(48vw,21rem)]">
        <FloralSpray play={opened} delay={0.8} seed={3} className="w-full" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-3 right-0 w-[min(48vw,21rem)]">
        <FloralSpray play={opened} delay={1.05} seed={19} flip className="w-full" />
      </div>

      {/* the curtains, tied back */}
      <motion.div aria-hidden="true" style={{ y: yDrape }} className="will-change-transform pointer-events-none absolute inset-y-0 left-0 right-0">
        <motion.div
          className="lace-drape lace-drape-l"
          initial={{ opacity: 0, x: -30 }}
          animate={opened ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 1.6, delay: 0.1, ease: EASE }}
        />
        <motion.div
          className="lace-drape lace-drape-r"
          initial={{ opacity: 0, x: 30 }}
          animate={opened ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 1.6, delay: 0.1, ease: EASE }}
        />
        <motion.div className="lace-tie left-[clamp(14px,4.5vw,72px)]" initial={{ opacity: 0, scale: 0.6 }} animate={opened ? { opacity: 1, scale: 1 } : {}} transition={{ duration: 1.2, delay: 0.6, ease: EASE }}>
          <SatinBow className="w-full overflow-visible" />
        </motion.div>
        <motion.div className="lace-tie right-[clamp(14px,4.5vw,72px)]" style={{ translate: '50% -40%' }} initial={{ opacity: 0, scale: 0.6 }} animate={opened ? { opacity: 1, scale: 1 } : {}} transition={{ duration: 1.2, delay: 0.7, ease: EASE }}>
          <SatinBow className="w-full overflow-visible" />
        </motion.div>
      </motion.div>

      {/* the invitation, set inside the arch */}
      <motion.div style={{ y: yText, opacity: fade }} className="will-change-transform lace-arch-slot">
        <div className="flex flex-col items-center px-[16%] pt-[31%] md:pt-[29%]">
        {invitation.blessing && (
          <motion.div {...show(0)}>
            <Blessing {...invitation.blessing} className="text-[clamp(1.35rem,5.6vw,2.1rem)] leading-tight text-gold-deep" />
          </motion.div>
        )}
        <motion.p {...show(0.12)} className="eyebrow mt-3 max-w-[17rem] text-[0.6rem] leading-[1.9] text-gold-deep md:mt-4">
          {invitation.eyebrow}
        </motion.p>

        <h1 id="hero-title" className="mt-[clamp(0.9rem,2.6svh,1.75rem)] flex flex-col items-center font-display font-light leading-[0.95] text-ink">
          <SplitText text={couple.partnerOne.firstName} play={opened} delay={0.25} stagger={0.05} duration={1.4} className="block text-[clamp(2.9rem,13vw,4.6rem)]" />
          <motion.span
            aria-hidden="true"
            className="script block text-[clamp(2.4rem,10vw,4rem)] leading-[1.15] text-gold"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={opened ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 1.6, delay: 0.6, ease: EASE }}
          >
            &amp;
          </motion.span>
          <span className="sr-only"> and </span>
          <SplitText text={couple.partnerTwo.firstName} play={opened} delay={0.7} stagger={0.05} duration={1.4} className="block text-[clamp(2.9rem,13vw,4.6rem)]" />
        </h1>

        <motion.div
          aria-hidden="true"
          className="mt-5 flex items-center gap-2"
          initial={{ opacity: 0, scaleX: 0.3 }}
          animate={opened ? { opacity: 1, scaleX: 1 } : {}}
          transition={{ duration: 1.4, delay: 1.1, ease: EASE }}
        >
          <span className="h-px w-10 bg-gold/60" />
          <span className="size-1.5 rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff,#e2d3bb)] ring-1 ring-gold/50" />
          <span className="h-px w-10 bg-gold/60" />
        </motion.div>

        <motion.p {...show(1.2)} className="serif-italic mt-4 max-w-[19rem] text-[clamp(1rem,3.9vw,1.25rem)] leading-relaxed text-ink-soft md:max-w-sm">
          {invitation.message}
        </motion.p>

        <motion.div {...show(1.4)} className="mt-5 flex flex-col items-center gap-1.5">
          <span className="eyebrow text-[0.6rem] text-gold-deep">{d.weekday}</span>
          <time dateTime={wedding.date} className="font-display text-[clamp(1.4rem,5.4vw,1.9rem)] leading-none tracking-wide text-ink">
            {d.day} {d.month} {d.year}
          </time>
          <span className="eyebrow text-[0.6rem] text-ink-soft">{locationLabel}</span>
        </motion.div>
        </div>
      </motion.div>

      <motion.a
        href="#invitation"
        initial={{ opacity: 0 }}
        animate={opened ? { opacity: 1 } : {}}
        transition={{ duration: 1.2, delay: 2.2 }}
        className="absolute bottom-[calc(var(--safe-bottom)+1rem)] left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 p-2 text-ink-soft"
        aria-label="Scroll to the invitation"
      >
        <span className="eyebrow text-[0.6rem]">Scroll</span>
        <span className="relative block h-10 w-px overflow-hidden bg-ink/15">
          <span className="absolute inset-x-0 top-0 block h-1/2 animate-[drift-down_2.4s_var(--ease-silk)_infinite] bg-gold-deep" />
        </span>
      </motion.a>
    </section>
  )
}
