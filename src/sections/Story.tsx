import { motion, useScroll, useSpring, useTransform } from 'motion/react'
import { useRef } from 'react'
import { wedding } from '../config'
import type { Person, StoryChapter } from '../config/types'
import { roman } from '../lib/date'
import { EASE, VIEWPORT } from '../lib/motion'
import { BotanicalSpray, Ornament } from '../components/decor/Botanical'
import { Reveal } from '../components/motion/Reveal'
import { SplitText } from '../components/motion/SplitText'
import { SectionHeading } from '../components/ui/SectionHeading'

const { couple, story } = wedding

const archClip = { clipPath: 'url(#clip-arch)', WebkitClipPath: 'url(#clip-arch)' } as const

/** Arch-masked portrait. Without a photo, an illustrated monogram plate stands in. */
function Portrait({ person, variant }: { person: Person; variant: 'one' | 'two' }) {
  const plate =
    variant === 'one'
      ? 'bg-[linear-gradient(170deg,var(--c-blush),color-mix(in_oklab,var(--c-champagne)_80%,var(--c-ivory))_70%)]'
      : 'bg-[linear-gradient(170deg,color-mix(in_oklab,var(--c-sage)_55%,var(--c-ivory)),color-mix(in_oklab,var(--c-champagne)_80%,var(--c-ivory))_70%)]'

  return (
    <div className="relative aspect-[3/4] w-full">
      {/* offset gold outline, like a mount behind a print */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${variant === 'one' ? 'translate-x-3 translate-y-3' : '-translate-x-3 translate-y-3'} bg-gold/35`}
        style={archClip}
      />
      <motion.div
        className="absolute inset-0"
        initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
        viewport={VIEWPORT}
        transition={{ duration: 1.6, ease: EASE }}
      >
        <div className={`absolute inset-0 overflow-hidden ${plate}`} style={archClip}>
          {person.photo ? (
            <motion.img
              src={person.photo.src}
              srcSet={person.photo.srcSet}
              sizes="(min-width: 768px) 30vw, 80vw"
              alt={person.photo.alt}
              width={person.photo.width}
              height={person.photo.height}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
              initial={{ scale: 1.2 }}
              whileInView={{ scale: 1 }}
              viewport={VIEWPORT}
              transition={{ duration: 2.2, ease: EASE }}
            />
          ) : (
            <div className="grain relative h-full w-full" role="img" aria-label={`Illustrated monogram for ${person.firstName}`}>
              <span
                aria-hidden="true"
                className="display serif-italic absolute inset-x-0 top-[24%] text-center text-[clamp(8rem,30vw,15rem)] leading-none text-ivory/90 [text-shadow:0_1px_0_rgba(0,0,0,.06)]"
              >
                {person.firstName.charAt(0)}
              </span>
              <BotanicalSpray
                tone={variant === 'one' ? 'blush' : 'sage'}
                seed={variant === 'one' ? 21 : 33}
                className={`absolute bottom-0 w-[78%] ${variant === 'one' ? '-left-[6%]' : '-right-[6%] -scale-x-100'}`}
              />
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}

function PersonBlock({ person, variant }: { person: Person; variant: 'one' | 'two' }) {
  const right = variant === 'two'
  return (
    <article className={`relative flex flex-col ${right ? 'md:items-end md:text-right' : ''}`}>
      <div className="w-[min(78vw,24rem)] self-center md:self-auto">
        <Portrait person={person} variant={variant} />
      </div>
      <div className={`relative z-10 -mt-10 max-w-sm self-center text-center md:-mt-16 md:self-auto ${right ? 'md:mr-[-2rem] md:text-right' : 'md:ml-[-2rem] md:text-left'}`}>
        <h3 className="display text-[clamp(3.75rem,13vw,6.5rem)] text-ink">
          <SplitText text={person.firstName} />
        </h3>
        <Reveal delay={0.25}>
          <p className="eyebrow mt-3 text-gold-deep">{person.fullName}</p>
          {person.parentage && <p className="serif-italic mt-2 text-lg text-ink-soft">{person.parentage}</p>}
          {person.bio && <p className="body-copy mt-5">{person.bio}</p>}
        </Reveal>
      </div>
    </article>
  )
}

function Timeline({ chapters }: { chapters: StoryChapter[] }) {
  const ref = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 55%'] })
  const progress = useSpring(useTransform(scrollYProgress, [0, 1], [0, 1]), { stiffness: 80, damping: 24, mass: 0.4 })

  return (
    <div className="mt-28 md:mt-44">
      <div className="mb-14 flex flex-col items-center gap-4 text-center md:mb-20">
        <p className="eyebrow text-gold-deep">How it unfolded</p>
        <Ornament />
      </div>

      <ol ref={ref} className="relative mx-auto max-w-5xl">
        {/* the thread */}
        <span aria-hidden="true" className="absolute bottom-0 left-[11px] top-0 w-px bg-gold/25 md:left-1/2" />
        <motion.span
          aria-hidden="true"
          style={{ scaleY: progress }}
          className="absolute bottom-0 left-[11px] top-0 w-px origin-top bg-gold-deep md:left-1/2"
        />

        {chapters.map((c, i) => {
          const flip = i % 2 === 1
          return (
            <li key={c.marker + i} className="relative grid gap-3 pb-16 pl-12 last:pb-0 md:grid-cols-2 md:gap-20 md:pb-24 md:pl-0">
              {/* node */}
              <motion.span
                aria-hidden="true"
                className="absolute left-[5px] top-3 size-[13px] rotate-45 border border-gold-deep bg-ivory md:left-1/2 md:-ml-[6px] md:top-8"
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.8, ease: EASE }}
              />
              <Reveal
                x={flip ? 30 : -30}
                y={0}
                className={`${flip ? 'md:order-2 md:text-left' : 'md:text-right'}`}
              >
                <span
                  className="display block text-[clamp(3.75rem,11vw,8rem)] text-transparent [-webkit-text-stroke:1px_var(--c-gold)]"
                  aria-hidden="true"
                >
                  {c.marker}
                </span>
              </Reveal>
              <Reveal delay={0.15} className={`md:pt-6 ${flip ? 'md:order-1 md:text-right' : ''}`}>
                <p className="eyebrow text-gold-deep">
                  <span className="sr-only">{c.marker} · </span>Chapter {roman(i + 1)}
                </p>
                <h4 className="font-display mt-3 text-3xl leading-tight text-ink md:text-4xl">{c.title}</h4>
                <p className={`body-copy mt-4 max-w-md ${flip ? 'md:ml-auto' : ''}`}>{c.text}</p>
              </Reveal>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** The couple chapter — rendered only when the config includes a story. */
export function Story() {
  if (!story) return null
  return (
    <section id="story" aria-labelledby="story-title" className="relative overflow-hidden py-28 md:py-44">
      <div className="container-luxe">
        <SectionHeading id="story-title" index="I" eyebrow="The couple" title={story.title} intro={story.intro} align="center" />

        <div className="relative mt-20 grid gap-24 md:mt-28 md:grid-cols-12 md:gap-0">
          <div className="md:col-span-5 md:col-start-1">
            <PersonBlock person={couple.partnerOne} variant="one" />
          </div>

          <motion.div
            aria-hidden="true"
            className="script pointer-events-none -my-16 text-center text-[clamp(6rem,22vw,13rem)] text-gold/80 md:absolute md:left-1/2 md:top-[30%] md:my-0 md:-translate-x-1/2"
            initial={{ opacity: 0, scale: 0.8, rotate: -8 }}
            whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 1.8, ease: EASE }}
          >
            &amp;
          </motion.div>

          <div className="md:col-span-5 md:col-start-8 md:mt-56">
            <PersonBlock person={couple.partnerTwo} variant="two" />
          </div>
        </div>

        <Timeline chapters={story.chapters} />
      </div>
    </section>
  )
}
