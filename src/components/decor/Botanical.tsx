import { motion } from 'motion/react'
import { useMemo } from 'react'
import { archOutline, blossomPetals, branch } from '../../decor/geometry'
import { EASE, VIEWPORT } from '../../lib/motion'

type Tone = 'sage' | 'gold' | 'ink' | 'champagne' | 'blush'

const TONE: Record<Tone, { stroke: string; fill: string; petal: string }> = {
  sage: { stroke: 'var(--c-sage-deep)', fill: 'var(--c-sage)', petal: 'var(--c-ivory)' },
  gold: { stroke: 'var(--c-gold)', fill: 'var(--c-champagne)', petal: 'var(--c-ivory)' },
  ink: { stroke: 'var(--c-ink-soft)', fill: 'var(--c-champagne)', petal: 'var(--c-ivory)' },
  champagne: { stroke: 'var(--c-champagne)', fill: 'var(--c-champagne)', petal: 'var(--c-blush)' },
  blush: { stroke: 'var(--c-gold)', fill: 'var(--c-blush)', petal: 'var(--c-ivory)' },
}

interface SprayProps {
  className?: string
  tone?: Tone
  seed?: number
  /** Grow the spray (stems draw, leaves unfurl) when it enters the viewport. */
  grow?: boolean
  /** Drive the growth externally instead of on scroll (e.g. after the envelope opens). */
  play?: boolean
  delay?: number
  blossoms?: boolean
}

/**
 * Hand-tuned botanical spray, generated from deterministic geometry.
 * Origin is the bottom-left; rotate/flip with CSS to place it in any corner.
 */
export function BotanicalSpray({ className, tone = 'sage', seed = 1, grow = true, play, delay = 0, blossoms = true }: SprayProps) {
  const c = TONE[tone]
  const stems = useMemo(
    () => [
      branch({ x: 30, y: 300, length: 250, angle: -58, bend: 0.16, leaves: 9, seed }),
      branch({ x: 30, y: 300, length: 172, angle: -86, bend: -0.2, leaves: 6, seed: seed + 11 }),
      branch({ x: 30, y: 300, length: 158, angle: -26, bend: 0.22, leaves: 6, seed: seed + 23 }),
    ],
    [seed],
  )
  const petals = useMemo(() => blossomPetals(15, 5), [])
  const small = useMemo(() => blossomPetals(10, 5), [])

  /** Animation props: on scroll-into-view, or driven by `play`. */
  const trigger = (from: Record<string, number>, to: Record<string, number>, duration: number, wait: number) => {
    if (!grow) return {}
    const transition = { duration, delay: delay + wait, ease: EASE }
    return play === undefined
      ? { initial: from, whileInView: to, viewport: VIEWPORT, transition }
      : { initial: from, animate: play ? to : from, transition }
  }
  const anim = (i: number) => trigger({ scale: 0, opacity: 0 }, { scale: 1, opacity: 1 }, 0.9, 0.35 + i * 0.045)

  let leafIndex = 0
  return (
    <svg viewBox="0 0 320 320" className={className} aria-hidden="true" focusable="false" fill="none">
      {stems.map((b, si) => (
        <g key={si}>
          <motion.path
            d={b.stem}
            stroke={c.stroke}
            strokeWidth={1.3}
            strokeLinecap="round"
            {...trigger({ pathLength: 0 }, { pathLength: 1 }, 1.6, si * 0.15)}
          />
          {b.leaves.map((l, li) => {
            const i = leafIndex++
            return (
              <g key={li} transform={`translate(${l.x} ${l.y}) rotate(${l.angle})`}>
                <motion.path
                  d={l.d}
                  fill={c.fill}
                  fillOpacity={0.32}
                  stroke={c.stroke}
                  strokeWidth={0.9}
                  style={{ originX: 0, originY: 0.5 }}
                  {...anim(i)}
                />
              </g>
            )
          })}
        </g>
      ))}
      {blossoms &&
        [stems[1], stems[2]].map((b, bi) => (
          <motion.g
            key={bi}
            transform={`translate(${b.tip.x} ${b.tip.y})`}
            {...trigger({ opacity: 0 }, { opacity: 1 }, 1.2, 1.1 + bi * 0.2)}
          >
            {(bi === 0 ? petals : small).map((p, pi) => (
              <path key={pi} d={p.d} transform={`rotate(${p.angle})`} fill={c.petal} fillOpacity={0.9} stroke={c.stroke} strokeWidth={0.9} />
            ))}
            <circle r={bi === 0 ? 3.2 : 2.4} fill={c.stroke} />
          </motion.g>
        ))}
      {blossoms && (
        <g fill={c.stroke}>
          <circle cx={stems[0].tip.x + 8} cy={stems[0].tip.y - 6} r={2.2} />
          <circle cx={stems[0].tip.x - 6} cy={stems[0].tip.y - 12} r={1.6} />
        </g>
      )}
    </svg>
  )
}

/** Hairline–diamond–hairline divider that draws outward from the centre. */
export function Ornament({ className = '', tone = 'gold', width = 220 }: { className?: string; tone?: Tone; width?: number }) {
  const stroke = TONE[tone].stroke
  const half = width / 2
  return (
    <svg viewBox={`0 0 ${width} 20`} className={className} style={{ width }} aria-hidden="true" fill="none">
      <motion.path
        d={`M${half - 14} 10H6`}
        stroke={stroke}
        strokeWidth={1}
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 1.4, ease: EASE }}
      />
      <motion.path
        d={`M${half + 14} 10H${width - 6}`}
        stroke={stroke}
        strokeWidth={1}
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 1.4, ease: EASE }}
      />
      <circle cx={4} cy={10} r={1.6} fill={stroke} />
      <circle cx={width - 4} cy={10} r={1.6} fill={stroke} />
      <motion.path
        d={`M${half} 2l7 8-7 8-7-8z`}
        stroke={stroke}
        strokeWidth={1}
        initial={{ opacity: 0, scale: 0.4 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 1, delay: 0.3, ease: EASE }}
      />
      <circle cx={half} cy={10} r={1.8} fill={stroke} />
    </svg>
  )
}

/** Double-line pointed arch. Stretches to its box without distorting the stroke. */
export function ArchFrame({ className = '', tone = 'gold', double = true }: { className?: string; tone?: Tone; double?: boolean }) {
  const stroke = TONE[tone].stroke
  return (
    <svg viewBox="0 0 200 300" preserveAspectRatio="none" className={className} aria-hidden="true" fill="none">
      <path d={archOutline(200, 300, 0.3)} stroke={stroke} strokeWidth={1} vectorEffect="non-scaling-stroke" />
      {double && (
        <path
          d={archOutline(184, 292, 0.3)}
          transform="translate(8 8)"
          stroke={stroke}
          strokeOpacity={0.55}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  )
}

/** Couple monogram: initials split by a script ampersand inside a fine ring. */
export function Monogram({ initials, className = '', light = false }: { initials: [string, string]; className?: string; light?: boolean }) {
  const ink = light ? 'var(--c-ivory)' : 'var(--c-ink)'
  const gold = light ? 'var(--c-champagne)' : 'var(--c-gold)'
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label={`${initials[0]} and ${initials[1]}`}>
      <circle cx="60" cy="60" r="56" fill="none" stroke={gold} strokeWidth="0.9" />
      <circle cx="60" cy="60" r="51" fill="none" stroke={gold} strokeWidth="0.5" strokeOpacity="0.6" />
      <text x="36" y="72" textAnchor="middle" fontFamily="var(--font-display)" fontSize="38" fontWeight="300" fill={ink}>
        {initials[0]}
      </text>
      <text x="60" y="80" textAnchor="middle" fontFamily="var(--font-script)" fontSize="30" fill={gold}>
        &amp;
      </text>
      <text x="84" y="72" textAnchor="middle" fontFamily="var(--font-display)" fontSize="38" fontWeight="300" fill={ink}>
        {initials[1]}
      </text>
    </svg>
  )
}

/** Shared SVG clip-path definitions (arch masks for portraits & media). Rendered once. */
export function SvgDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="clip-arch" clipPathUnits="objectBoundingBox">
          <path d={archOutline(1, 1, 0.3) + 'Z'} />
        </clipPath>
        <clipPath id="clip-arch-soft" clipPathUnits="objectBoundingBox">
          <path d="M0 1V0.36C0 0.16 0.22 0 0.5 0C0.78 0 1 0.16 1 0.36V1Z" />
        </clipPath>
      </defs>
    </svg>
  )
}
