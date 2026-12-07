import { useInView } from 'motion/react'
import { useId, useMemo, useRef, type CSSProperties } from 'react'
import { branch, seeded, type Leaf as BranchLeaf } from '../../decor/geometry'
import { motif } from '../../lib/motif'

/**
 * Animated florals: layered roses, jasmine (mullappoo) and buds on leafy stems.
 * On entering the view the stems draw themselves, leaves unfurl and each flower
 * opens ring by ring; afterwards the spray sways gently. Decorative (aria-hidden).
 *
 * Every grow / draw / sway is a CSS animation (see `.fl-*` in index.css), started by
 * one class on the <svg> — hundreds of shapes, zero JS animation objects. The sway
 * turns the whole <svg> with transform keyframes, so it runs on the compositor.
 */

interface Palette {
  petalIn: string
  petalOut: string
  petalEdge: string
  leafA: string
  leafB: string
  vein: string
  stem: string
  heart: string
  jasmine: string
}

/** Colours follow the design: ivory & gold on emerald leaves, or blush & white on soft sage. */
const PALETTES: Record<string, Palette> = {
  islamic: {
    petalIn: '#E6D3A6',
    petalOut: '#FFFBF0',
    petalEdge: 'color-mix(in oklab, var(--c-gold) 75%, transparent)',
    leafA: 'color-mix(in oklab, var(--c-sage) 85%, #fff)',
    leafB: 'var(--c-sage-deep)',
    vein: 'color-mix(in oklab, var(--c-champagne) 70%, transparent)',
    stem: 'var(--c-sage-deep)',
    heart: 'var(--c-gold)',
    jasmine: '#FFFDF6',
  },
  lace: {
    petalIn: '#E9BFB4',
    petalOut: '#FFF7F3',
    petalEdge: 'rgba(200, 150, 140, 0.55)',
    leafA: '#B9C8AB',
    leafB: '#6E8A66',
    vein: 'rgba(255, 255, 255, 0.55)',
    stem: '#7D9675',
    heart: '#D9B46E',
    jasmine: '#FFFFFF',
  },
  botanical: {
    petalIn: 'var(--c-blush)',
    petalOut: '#FFFDF9',
    petalEdge: 'color-mix(in oklab, var(--c-gold) 60%, transparent)',
    leafA: 'color-mix(in oklab, var(--c-sage) 80%, #fff)',
    leafB: 'var(--c-sage-deep)',
    vein: 'rgba(255,255,255,.5)',
    stem: 'var(--c-sage-deep)',
    heart: 'var(--c-gold)',
    jasmine: '#FFFFFF',
  },
}

const r1 = (n: number) => Math.round(n * 10) / 10

/** Rose / peony petal: wide, with a soft notch at the tip. Points up (−y). */
function rosePetal(l: number, w: number) {
  return `M0 0C${r1(-w)} ${r1(-l * 0.25)} ${r1(-w * 0.95)} ${r1(-l * 0.86)} ${r1(-w * 0.34)} ${r1(-l)}Q0 ${r1(-l * 0.9)} ${r1(w * 0.34)} ${r1(-l)}C${r1(w * 0.95)} ${r1(-l * 0.86)} ${r1(w)} ${r1(-l * 0.25)} 0 0Z`
}
/** Jasmine petal: slim and pointed. */
function slimPetal(l: number, w: number) {
  return `M0 0C${r1(-w)} ${r1(-l * 0.35)} ${r1(-w * 0.55)} ${r1(-l * 0.92)} 0 ${r1(-l)}C${r1(w * 0.55)} ${r1(-l * 0.92)} ${r1(w)} ${r1(-l * 0.35)} 0 0Z`
}

/** Timing for one CSS-animated part: duration, delay and (optionally) the starting twist. */
const anim = (duration: number, delay: number, twist = 0): CSSProperties =>
  ({ animationDuration: `${duration}s`, animationDelay: `${r1(delay)}s`, ...(twist ? { '--fr': `${twist}deg` } : {}) }) as CSSProperties

/* ─────────────── single flowers ─────────────── */

interface FlowerProps {
  x: number
  y: number
  r: number
  rot?: number
  delay: number
  ids: Ids
}
interface Ids {
  petal: string
  leaf: string
  heart: string
}

/** A layered rose: three rings of petals and a curled heart, opening ring by ring. */
function Rose({ x, y, r, rot = 0, delay, ids }: FlowerProps) {
  const rings = [
    { n: 6, l: r, w: r * 0.66, off: 0 },
    { n: 5, l: r * 0.74, w: r * 0.55, off: 34 },
    { n: 4, l: r * 0.5, w: r * 0.42, off: 12 },
  ]
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)})`}>
      {rings.map((ring, i) => (
        <g key={i} className="fl-grow" style={anim(1.3, delay + i * 0.16, -40)}>
          {Array.from({ length: ring.n }, (_, k) => (
            <path
              key={k}
              d={rosePetal(ring.l, ring.w)}
              transform={`rotate(${r1(ring.off + (360 / ring.n) * k)})`}
              fill={`url(#${ids.petal})`}
              stroke="var(--fl-edge)"
              strokeWidth="0.6"
            />
          ))}
        </g>
      ))}
      <g className="fl-grow" style={anim(1, delay + 0.55)}>
        <circle r={r1(r * 0.26)} fill={`url(#${ids.heart})`} />
        <path
          d={`M${r1(-r * 0.14)} ${r1(r * 0.02)}a${r1(r * 0.13)} ${r1(r * 0.13)} 0 1 1 ${r1(r * 0.2)} ${r1(r * 0.08)}M${r1(-r * 0.04)} ${r1(-r * 0.06)}a${r1(r * 0.06)} ${r1(r * 0.06)} 0 1 1 ${r1(r * 0.1)} ${r1(r * 0.05)}`}
          fill="none"
          stroke="var(--fl-edge)"
          strokeWidth="0.8"
          strokeLinecap="round"
        />
      </g>
    </g>
  )
}

/** Jasmine — five slim white petals and a golden eye. */
function Jasmine({ x, y, r, rot = 0, delay }: FlowerProps) {
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)})`}>
      <g className="fl-grow" style={anim(1.1, delay, 60)}>
        {Array.from({ length: 5 }, (_, k) => (
          <path key={k} d={slimPetal(r, r * 0.34)} transform={`rotate(${72 * k})`} fill="var(--fl-jasmine)" stroke="var(--fl-edge)" strokeWidth="0.5" />
        ))}
        <circle r={r1(r * 0.16)} fill="var(--fl-heart)" />
      </g>
    </g>
  )
}

/** A closed bud with its sepals. */
function Bud({ x, y, r, rot = 0, delay, ids }: FlowerProps) {
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) rotate(${r1(rot + 90)})`}>
      <g className="fl-grow" style={anim(1, delay)}>
        <path d={slimPetal(r * 1.25, r * 0.62)} fill={`url(#${ids.petal})`} stroke="var(--fl-edge)" strokeWidth="0.5" />
        <path d={slimPetal(r * 0.8, r * 0.3)} transform="rotate(-24)" fill={`url(#${ids.leaf})`} />
        <path d={slimPetal(r * 0.8, r * 0.3)} transform="rotate(24)" fill={`url(#${ids.leaf})`} />
      </g>
    </g>
  )
}

function LeafShape({ l, delay, ids }: { l: BranchLeaf; delay: number; ids: Ids }) {
  return (
    <g transform={`translate(${l.x} ${l.y}) rotate(${l.angle})`}>
      <g className="fl-leaf" style={anim(0.9, delay)}>
        <path d={l.d} fill={`url(#${ids.leaf})`} />
        <path d={`M0 0L${r1(leafLen(l.d) * 0.86)} 0`} stroke="var(--fl-vein)" strokeWidth="0.6" fill="none" />
      </g>
    </g>
  )
}
/** Length of a leafPath() leaf, read from its tip coordinate. */
function leafLen(d: string) {
  const m = d.match(/ ([\d.]+) 0C/)
  return m ? Number(m[1]) : 10
}

/* ─────────────── compositions ─────────────── */

type Kind = 'rose' | 'jasmine' | 'bud'
interface Bloom {
  kind: Kind
  x: number
  y: number
  r: number
  rot: number
  t: number
}
interface Art {
  stems: { d: string; t: number }[]
  leaves: { l: BranchLeaf; t: number }[]
  blooms: Bloom[]
  dots: { x: number; y: number; r: number; t: number }[]
  w: number
  h: number
  origin: string
}

export type SprayVariant = 'corner' | 'garland' | 'bouquet'

function compose(variant: SprayVariant, seed: number): Art {
  const rnd = seeded(seed)
  const stems: Art['stems'] = []
  const leaves: Art['leaves'] = []
  const blooms: Bloom[] = []
  const dots: Art['dots'] = []
  const add = (x: number, y: number, length: number, angle: number, bend: number, t: number, tip: Kind, size: number, nLeaves = 5) => {
    const b = branch({ x, y, length, angle, bend, leaves: nLeaves, leafSize: 1.15, seed: Math.floor(rnd() * 1000) })
    stems.push({ d: b.stem, t })
    b.leaves.forEach((l, i) => leaves.push({ l, t: t + 0.25 + (i / b.leaves.length) * 0.7 }))
    blooms.push({ kind: tip, x: b.tip.x, y: b.tip.y, r: size, rot: rnd() * 60, t: t + 0.8 })
    return b
  }

  if (variant === 'corner') {
    // rooted in the bottom-left corner, fanning up and to the right
    add(18, 292, 230, -62, 0.14, 0, 'rose', 30, 6)
    add(18, 292, 250, -28, -0.12, 0.15, 'rose', 24, 6)
    add(18, 292, 170, -84, 0.2, 0.3, 'jasmine', 15, 4)
    add(18, 292, 160, -8, -0.18, 0.35, 'bud', 11, 4)
    add(40, 280, 130, -46, 0.3, 0.5, 'jasmine', 13, 3)
    blooms.push({ kind: 'rose', x: 62, y: 248, r: 26, rot: 20, t: 0.5 })
    blooms.push({ kind: 'jasmine', x: 110, y: 232, r: 12, rot: 10, t: 1.1 })
    blooms.push({ kind: 'jasmine', x: 36, y: 200, r: 11, rot: 40, t: 1.2 })
    for (let i = 0; i < 16; i++) dots.push({ x: 30 + rnd() * 220, y: 60 + rnd() * 220, r: 1.2 + rnd() * 1.6, t: 1 + rnd() })
    return { stems, leaves, blooms, dots, w: 300, h: 300, origin: '6% 97%' }
  }
  if (variant === 'garland') {
    // a centred cluster with trailing stems to either side
    for (const dir of [-1, 1]) {
      const a = dir < 0 ? 180 : 0
      add(170, 62, 150, a + dir * -6, dir * 0.12, 0.1, 'jasmine', 12, 6)
      add(170, 62, 110, a + dir * 14, dir * -0.15, 0.25, 'bud', 9, 4)
      add(170, 62, 80, a + dir * -26, dir * 0.2, 0.35, 'jasmine', 10, 3)
    }
    blooms.push({ kind: 'rose', x: 170, y: 60, r: 30, rot: 0, t: 0.4 })
    blooms.push({ kind: 'rose', x: 136, y: 70, r: 19, rot: 30, t: 0.6 })
    blooms.push({ kind: 'rose', x: 204, y: 70, r: 19, rot: 50, t: 0.7 })
    for (let i = 0; i < 14; i++) dots.push({ x: 40 + rnd() * 260, y: 30 + rnd() * 70, r: 1.1 + rnd() * 1.4, t: 1 + rnd() })
    return { stems, leaves, blooms, dots, w: 340, h: 120, origin: '50% 55%' }
  }
  // bouquet: rising from a bottom-centre point
  add(150, 330, 250, -96, 0.06, 0, 'rose', 32, 6)
  add(150, 330, 230, -72, -0.1, 0.1, 'rose', 26, 6)
  add(150, 330, 230, -118, 0.12, 0.15, 'rose', 25, 6)
  add(150, 330, 200, -52, -0.18, 0.3, 'jasmine', 15, 4)
  add(150, 330, 200, -138, 0.18, 0.35, 'jasmine', 15, 4)
  add(150, 330, 170, -86, 0.3, 0.45, 'bud', 12, 3)
  add(150, 330, 160, -105, -0.3, 0.5, 'bud', 11, 3)
  blooms.push({ kind: 'rose', x: 150, y: 168, r: 22, rot: 15, t: 0.9 })
  blooms.push({ kind: 'jasmine', x: 118, y: 140, r: 12, rot: 15, t: 1.2 })
  blooms.push({ kind: 'jasmine', x: 186, y: 134, r: 12, rot: 45, t: 1.25 })
  for (let i = 0; i < 18; i++) dots.push({ x: 50 + rnd() * 200, y: 40 + rnd() * 200, r: 1.2 + rnd() * 1.5, t: 1 + rnd() })
  return { stems, leaves, blooms, dots, w: 300, h: 340, origin: '50% 97%' }
}

interface FloralSprayProps {
  variant?: SprayVariant
  className?: string
  seed?: number
  /** Start growing now; when omitted the spray grows as it scrolls into view. */
  play?: boolean
  delay?: number
  /** Mirror horizontally. */
  flip?: boolean
  /** Gentle sway once grown. */
  sway?: boolean
}

export function FloralSpray({ variant = 'corner', className = '', seed = 3, play, delay = 0, flip = false, sway = true }: FloralSprayProps) {
  const art = useMemo(() => compose(variant, seed), [variant, seed])
  const ref = useRef<SVGSVGElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.2 })
  const on = play ?? inView
  const uid = useId().replace(/:/g, '')
  const ids: Ids = { petal: `fp-${uid}`, leaf: `fl-${uid}`, heart: `fh-${uid}` }
  const pal = PALETTES[motif] ?? PALETTES.botanical
  const flowers = [...art.blooms].sort((a, b) => a.r - b.r)
  // flipped: mirror inside the drawing, and mirror the sway pivot to match
  const [ox, oy] = art.origin.split(' ')
  const origin = flip ? `${100 - parseFloat(ox)}% ${oy}` : art.origin

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${art.w} ${art.h}`}
      className={`${on ? 'fl-on' : ''} ${sway ? 'fl-sway' : ''} ${className}`}
      aria-hidden="true"
      fill="none"
      overflow="visible"
      style={{
        transformOrigin: origin,
        animationDelay: `${-seed}s`,
        ['--fl-edge' as string]: pal.petalEdge,
        ['--fl-vein' as string]: pal.vein,
        ['--fl-jasmine' as string]: pal.jasmine,
        ['--fl-heart' as string]: pal.heart,
      }}
    >
      <defs>
        <radialGradient id={ids.petal} cx="0.5" cy="1" r="1.05">
          <stop offset="0" stopColor={pal.petalIn} />
          <stop offset="0.75" stopColor={pal.petalOut} />
        </radialGradient>
        <linearGradient id={ids.leaf} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={pal.leafB} />
          <stop offset="1" stopColor={pal.leafA} />
        </linearGradient>
        <radialGradient id={ids.heart} cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor={pal.petalOut} />
          <stop offset="1" stopColor={pal.petalIn} />
        </radialGradient>
      </defs>
      <g transform={flip ? `translate(${art.w} 0) scale(-1 1)` : undefined}>
        {art.stems.map((s, i) => (
          <path key={i} className="fl-stem" style={anim(1.6, delay + s.t)} d={s.d} pathLength={1} stroke={pal.stem} strokeWidth="1.4" strokeLinecap="round" />
        ))}
        {art.leaves.map((l, i) => (
          <LeafShape key={i} l={l.l} delay={delay + l.t} ids={ids} />
        ))}
        {art.dots.map((d, i) => (
          <circle
            key={i}
            className="fl-grow"
            style={anim(0.8, delay + d.t + 0.6)}
            cx={r1(d.x)}
            cy={r1(d.y)}
            r={r1(d.r)}
            fill="var(--fl-jasmine)"
            stroke="var(--fl-edge)"
            strokeWidth="0.4"
          />
        ))}
        {flowers.map((b, i) => {
          const P = b.kind === 'rose' ? Rose : b.kind === 'jasmine' ? Jasmine : Bud
          return <P key={i} x={b.x} y={b.y} r={b.r} rot={b.rot} delay={delay + b.t} ids={ids} />
        })}
      </g>
    </svg>
  )
}

