import type { Transition, Variants } from 'motion/react'

/** One easing family across the whole experience: a long, silky deceleration. */
export const EASE = [0.22, 1, 0.36, 1] as const
/** Symmetric ease for things that travel and settle (curtains, cards). */
export const EASE_SILK = [0.65, 0, 0.35, 1] as const

export const DUR = { quick: 0.45, base: 0.9, slow: 1.3, epic: 1.8 } as const

export const VIEWPORT = { once: true, amount: 0.25 } as const
export const VIEWPORT_EARLY = { once: true, margin: '0px 0px -10% 0px' } as const

export const t = (duration: number = DUR.base, delay = 0): Transition => ({ duration, delay, ease: EASE })

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: (delay: number = 0) => ({ opacity: 1, y: 0, transition: t(DUR.slow, delay) }),
}

export const fade: Variants = {
  hidden: { opacity: 0 },
  show: (delay: number = 0) => ({ opacity: 1, transition: t(DUR.slow, delay) }),
}

export const stagger = (each = 0.08, delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: each, delayChildren } },
})
