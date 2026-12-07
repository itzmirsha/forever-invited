import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { DUR, EASE, VIEWPORT } from '../../lib/motion'

interface RevealProps {
  children: ReactNode
  className?: string
  delay?: number
  /** Vertical travel in px. */
  y?: number
  x?: number
  duration?: number
  as?: 'div' | 'p' | 'li' | 'span' | 'section' | 'figure' | 'header'
}

/** Fade + gentle rise when scrolled into view. Plays once. */
export function Reveal({ children, className, delay = 0, y = 26, x = 0, duration = DUR.slow, as = 'div' }: RevealProps) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={VIEWPORT}
      transition={{ duration, delay, ease: EASE }}
    >
      {children}
    </Tag>
  )
}
