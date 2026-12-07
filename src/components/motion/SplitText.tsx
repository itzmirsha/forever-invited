import { motion } from 'motion/react'
import { useMemo } from 'react'
import { DUR, EASE, VIEWPORT } from '../../lib/motion'

interface SplitTextProps {
  text: string
  className?: string
  /** Split into characters (headlines) or words (sentences). */
  by?: 'char' | 'word'
  delay?: number
  stagger?: number
  duration?: number
  /** `true`/`false` to drive it externally; omit to play when scrolled into view. */
  play?: boolean
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p'
  /** Extra classes for each masked unit (e.g. to tweak line height). */
  unitClassName?: string
}

/**
 * Masked, staggered typography: each glyph/word rises from behind a clipping line.
 * Screen readers get the plain text once (visually hidden); the animated glyphs are aria-hidden.
 */
export function SplitText({
  text,
  className,
  by = 'char',
  delay = 0,
  stagger,
  duration = DUR.slow,
  play,
  as = 'span',
  unitClassName = '',
}: SplitTextProps) {
  const words = useMemo(() => text.split(' '), [text])
  const each = stagger ?? (by === 'char' ? 0.045 : 0.06)
  const Tag = motion[as]

  const control =
    play === undefined
      ? { initial: 'hidden', whileInView: 'show', viewport: VIEWPORT }
      : { initial: 'hidden', animate: play ? 'show' : 'hidden' }

  let i = 0
  return (
    <Tag
      className={className}
      {...control}
      variants={{ hidden: {}, show: { transition: { staggerChildren: each, delayChildren: delay } } }}
    >
      <span className="sr-only">{text}</span>
      {words.map((word, wi) => (
        <span key={wi} aria-hidden="true" className="inline-block whitespace-nowrap">
          {(by === 'char' ? Array.from(word) : [word]).map((unit) => {
            const key = i++
            return (
              <span key={key} className={`inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom ${unitClassName}`}>
                <motion.span
                  className="inline-block"
                  variants={{
                    hidden: { y: '115%', rotate: by === 'char' ? 4 : 0, opacity: 0 },
                    show: { y: '0%', rotate: 0, opacity: 1, transition: { duration, ease: EASE } },
                  }}
                >
                  {unit}
                </motion.span>
              </span>
            )
          })}
          {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </Tag>
  )
}
