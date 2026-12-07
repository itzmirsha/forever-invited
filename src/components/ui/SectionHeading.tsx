import { motion } from 'motion/react'
import { SplitText } from '../motion/SplitText'
import { EASE, VIEWPORT } from '../../lib/motion'

interface SectionHeadingProps {
  /** Chapter numeral, e.g. "II". */
  index?: string
  eyebrow: string
  title: string
  intro?: string
  align?: 'left' | 'center'
  dark?: boolean
  className?: string
  id?: string
}

/**
 * The editorial heading that opens each chapter:
 * a numbered eyebrow, a display title whose last word turns italic, and a lede.
 */
export function SectionHeading({ index, eyebrow, title, intro, align = 'left', dark, className = '', id }: SectionHeadingProps) {
  const words = title.trim().split(' ')
  const last = words.pop() ?? ''
  const head = words.join(' ')
  const centered = align === 'center'

  return (
    <header className={`${centered ? 'mx-auto text-center' : ''} max-w-3xl ${className}`}>
      <motion.p
        className={`eyebrow flex items-center gap-4 ${centered ? 'justify-center' : ''} ${dark ? 'text-champagne' : 'text-gold-deep'}`}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 1.2, ease: EASE }}
      >
        {index && (
          <>
            <span className="font-display text-base tracking-[0.12em] normal-case italic">{index}</span>
            <motion.span
              aria-hidden="true"
              className="inline-block h-px w-10 origin-left bg-current opacity-60"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={VIEWPORT}
              transition={{ duration: 1.2, delay: 0.2, ease: EASE }}
            />
          </>
        )}
        {eyebrow}
      </motion.p>
      <h2 id={id} className={`display mt-5 text-[clamp(3rem,10vw,7.5rem)] ${dark ? 'text-ivory' : 'text-ink'}`}>
        {head && <SplitText text={head} by="word" />}{' '}
        <SplitText
          text={last}
          by="word"
          delay={0.12 * words.length}
          className={`serif-italic ${dark ? 'text-champagne' : 'text-gold-deep'}`}
        />
      </h2>
      {intro && (
        <motion.p
          className={`lede mt-6 ${centered ? 'mx-auto' : ''} max-w-xl ${dark ? 'text-ivory/80' : 'text-ink-soft'}`}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 1.2, delay: 0.35, ease: EASE }}
        >
          {intro}
        </motion.p>
      )}
    </header>
  )
}
