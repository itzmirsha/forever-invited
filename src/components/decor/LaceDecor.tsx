import { useMemo } from 'react'
import { wedding } from '../../config'
import { leafPath, seeded } from '../../decor/geometry'

/**
 * Ornaments for the `lace` motif: an embroidered floral lace arch, lace borders,
 * pearls and a satin bow — drawn as raised ivory thread on fabric. All decorative.
 *
 * The lace pieces hold thousands of shapes, so they are not rendered as live SVG:
 * each is drawn once to an SVG string and shown as an <img> from a cached blob URL.
 * The browser rasterises it once and scrolls/animates it as a single bitmap — no
 * per-shape layout, style or paint work. Same seed + size → same URL, so the arch
 * the veil opens onto and the hero arch share one decoded image.
 */

const r2 = (n: number) => Math.round(n * 10) / 10

/* ─────────────── colour ─────────────── */

function mixHex(a: string, b: string, t: number) {
  const pa = parseInt(a.replace('#', ''), 16)
  const pb = parseInt(b.replace('#', ''), 16)
  const ch = (shift: number) => Math.round(((pa >> shift) & 255) * t + ((pb >> shift) & 255) * (1 - t))
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0')}`
}

/** The embroidery thread: gold softened towards ivory (matches --lace-thread). */
const THREAD = mixHex(wedding.theme.colors.gold, wedding.theme.colors.ivory, 0.78)

/* ─────────────── static image cache ─────────────── */

const urls = new Map<string, string>()

function svgUrl(key: string, build: () => string) {
  let url = urls.get(key)
  if (!url) {
    url = URL.createObjectURL(new Blob([build()], { type: 'image/svg+xml' }))
    urls.set(key, url)
  }
  return url
}

const LACE_DEFS = `<defs>
<filter id="e" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="0.9" stdDeviation="0.65" flood-color="#5c4630" flood-opacity="0.5"/></filter>
<radialGradient id="pe" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset="0.55" stop-color="#f6efe4"/><stop offset="1" stop-color="#d6c6ad"/></radialGradient>
<radialGradient id="pt" cx="50%" cy="85%" r="90%"><stop offset="0" stop-color="#eadcc6"/><stop offset="0.6" stop-color="#fffcf6"/><stop offset="1" stop-color="#ffffff"/></radialGradient>
<pattern id="n" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 3.5L3.5 0L7 3.5L3.5 7Z" fill="none" stroke="${THREAD}" stroke-width="0.35" stroke-opacity="0.7"/><circle cx="3.5" cy="3.5" r="0.5" fill="${THREAD}" fill-opacity="0.5"/></pattern>
</defs>`

function svgDoc(viewBox: string, width: number, height: number, body: string, par = 'xMidYMid meet') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${r2(width)}" height="${r2(height)}" preserveAspectRatio="${par}" fill="none">${LACE_DEFS}${body}</svg>`
}

interface LaceImageProps {
  src: string
  width: number
  height: number
  className?: string
  style?: React.CSSProperties
}

function LaceImage({ src, width, height, className = '', style }: LaceImageProps) {
  return (
    <img
      src={src}
      width={Math.round(width)}
      height={Math.round(height)}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`pointer-events-none max-w-none select-none ${className}`}
      style={style}
    />
  )
}

/* ─────────────── geometry ─────────────── */

interface Sample {
  x: number
  y: number
  /** tangent angle in degrees */
  a: number
}

/** Point on a round-topped arch (w × h, semicircular crown), `inset` units inside its outline. */
function archAt(w: number, h: number, s: number, inset: number): Sample {
  const R = w / 2
  const side = h - R
  const arc = Math.PI * R
  if (s < side) return { x: inset, y: h - s, a: -90 }
  if (s < side + arc) {
    const ang = Math.PI + (s - side) / R
    const ux = Math.cos(ang)
    const uy = Math.sin(ang)
    return { x: R + ux * (R - inset), y: R + uy * (R - inset), a: (Math.atan2(ux, -uy) * 180) / Math.PI }
  }
  return { x: w - inset, y: R + (s - side - arc), a: 90 }
}

function archLength(w: number, h: number) {
  const R = w / 2
  return 2 * (h - R) + Math.PI * R
}

function archLine(w: number, h: number, inset: number) {
  const R = w / 2
  return `M${inset} ${h}L${inset} ${R}A${R - inset} ${R - inset} 0 0 1 ${w - inset} ${R}L${w - inset} ${h}`
}

/** Five rounded petals, like satin-stitched forget-me-nots. */
function petalPath(r: number) {
  const p = (n: number) => r2(n * r)
  return `M0 0C${p(-0.62)} ${p(-0.3)} ${p(-0.58)} ${p(-1.05)} 0 ${p(-1.02)}C${p(0.58)} ${p(-1.05)} ${p(0.62)} ${p(-0.3)} 0 0Z`
}

interface Flower {
  x: number
  y: number
  r: number
  rot: number
  petals: number
}
interface Leaf {
  x: number
  y: number
  a: number
  len: number
}
interface Pearl {
  x: number
  y: number
  r: number
}

function flowerSvg({ x, y, r, rot, petals }: Flower) {
  const d = petalPath(r)
  let s = `<g transform="translate(${r2(x)} ${r2(y)}) rotate(${r2(rot)})">`
  for (let i = 0; i < petals; i++) s += `<path d="${d}" transform="rotate(${r2((360 / petals) * i)})" fill="url(#pt)" stroke="${THREAD}" stroke-width="0.45"/>`
  return s + `<circle r="${r2(r * 0.3)}" fill="url(#pe)" stroke="${THREAD}" stroke-width="0.3"/></g>`
}

function gardenSvg({ flowers, leaves, pearls }: { flowers: Flower[]; leaves: Leaf[]; pearls: Pearl[] }) {
  let s = '<g filter="url(#e)">'
  for (const l of leaves)
    s += `<g transform="translate(${r2(l.x)} ${r2(l.y)}) rotate(${r2(l.a)})"><path d="${leafPath(l.len, l.len * 0.32)}" fill="url(#pt)" stroke="${THREAD}" stroke-width="0.45"/><path d="M0 0L${r2(l.len * 0.8)} 0" stroke="${THREAD}" stroke-width="0.35"/></g>`
  for (const f of flowers) s += flowerSvg(f)
  for (const p of pearls) s += `<circle cx="${r2(p.x)}" cy="${r2(p.y)}" r="${p.r}" fill="url(#pe)" stroke="${THREAD}" stroke-width="0.25"/>`
  return s + '</g>'
}

/* ─────────────── lace arch ─────────────── */

const ARCH_PAD = 14

function archSvg(w: number, h: number, band: number, seed: number) {
  const rnd = seeded(seed)
  const total = archLength(w, h)
  const R = w / 2
  const crown = h - R + (Math.PI * R) / 2
  const flowers: Flower[] = []
  const leaves: Leaf[] = []
  const pearls: Pearl[] = []

  // the vine: a gentle wave inside the band
  const vine: string[] = []
  for (let s = 0; s <= total; s += 6) {
    const p = archAt(w, h, s, band * 0.5 + Math.sin(s / 34) * band * 0.18)
    vine.push(`${vine.length ? 'L' : 'M'}${r2(p.x)} ${r2(p.y)}`)
  }

  // leaves along the vine
  for (let s = 8; s < total; s += 15 + rnd() * 10) {
    const p = archAt(w, h, s, band * 0.5 + Math.sin(s / 34) * band * 0.18)
    const side = rnd() > 0.5 ? 1 : -1
    leaves.push({ x: p.x, y: p.y, a: p.a + side * (40 + rnd() * 30), len: 7 + rnd() * 6 })
  }

  // flowers scattered through the band, larger and denser towards the crown
  const count = Math.round(total / 9)
  for (let i = 0; i < count; i++) {
    const s = rnd() * total
    const nearCrown = 1 - Math.min(1, Math.abs(s - crown) / (Math.PI * R * 0.55))
    const p = archAt(w, h, s, 6 + rnd() * (band - 8) * (1 + nearCrown * 0.4))
    flowers.push({ x: p.x, y: p.y, r: 3.4 + rnd() * 3.2 + nearCrown * 3.4 * rnd(), rot: rnd() * 72, petals: rnd() > 0.82 ? 6 : 5 })
  }
  // the crown cluster, spilling inward
  for (let i = 0; i < 26; i++) {
    const s = crown + (rnd() - 0.5) * Math.PI * R * 0.5
    const p = archAt(w, h, s, 8 + rnd() * band * 1.35)
    flowers.push({ x: p.x, y: p.y, r: 6 + rnd() * 5.5, rot: rnd() * 72, petals: 5 })
    if (rnd() > 0.4) leaves.push({ x: p.x, y: p.y, a: p.a + (rnd() > 0.5 ? 1 : -1) * (30 + rnd() * 60), len: 10 + rnd() * 7 })
  }
  // trailing drops of blossoms hanging from the crown
  for (const off of [-0.22, 0.22]) {
    const start = archAt(w, h, crown + off * Math.PI * R, band * 1.1)
    for (let k = 0; k < 6; k++) {
      const y = start.y + 10 + k * 13
      flowers.push({ x: start.x + Math.sin(k * 1.3) * 4, y, r: 4.6 - k * 0.45, rot: k * 31, petals: 5 })
    }
  }
  // pearls scattered between
  for (let i = 0; i < Math.round(total / 11); i++) {
    const p = archAt(w, h, rnd() * total, 4 + rnd() * band)
    pearls.push({ x: p.x, y: p.y, r: r2(0.9 + rnd() * 1.3) })
  }
  // a pearl string along the inner scallops
  for (let s = 4; s < total; s += 9) {
    const p = archAt(w, h, s, band + 7)
    pearls.push({ x: p.x, y: p.y, r: 1.25 })
  }
  flowers.sort((a, b) => a.r - b.r)

  const body =
    // the net ground of the lace
    `<path d="${archLine(w, h, band / 2)}" stroke="url(#n)" stroke-width="${band}"/>` +
    // scalloped edges, outer and inner
    `<path d="${archLine(w, h, 0)}" stroke="${THREAD}" stroke-width="0.8" stroke-dasharray="0.1 6" stroke-linecap="round"/>` +
    `<path d="${archLine(w, h, 1.5)}" stroke="${THREAD}" stroke-width="0.5" stroke-opacity="0.8"/>` +
    `<path d="${archLine(w, h, band + 2)}" stroke="${THREAD}" stroke-width="5" stroke-opacity="0.35" stroke-dasharray="5 3" stroke-linecap="round"/>` +
    `<path d="${vine.join('')}" stroke="${THREAD}" stroke-width="0.8" stroke-opacity="0.8"/>` +
    gardenSvg({ flowers, leaves, pearls })

  return svgDoc(`${-ARCH_PAD} ${-ARCH_PAD} ${w + ARCH_PAD * 2} ${h + ARCH_PAD}`, w + ARCH_PAD * 2, h + ARCH_PAD, body, 'xMidYMin meet')
}

interface LaceArchProps {
  className?: string
  /** Drawing units; the image keeps this aspect ratio. */
  w?: number
  h?: number
  /** Width of the embroidered band. */
  band?: number
  seed?: number
}

/**
 * A round-topped arch of embroidered lace: a net band edged with scallops,
 * a trailing vine, leaves, satin-stitch flowers and pearls, densest at the crown.
 */
export function LaceArch({ className = '', w = 400, h = 620, band = 46, seed = 3 }: LaceArchProps) {
  const src = useMemo(() => svgUrl(`arch:${w}:${h}:${band}:${seed}`, () => archSvg(w, h, band, seed)), [w, h, band, seed])
  return <LaceImage src={src} width={w + ARCH_PAD * 2} height={h + ARCH_PAD} className={className} />
}

/* ─────────────── lace border ─────────────── */

function borderSvg(w: number, seed: number) {
  const rnd = seeded(seed)
  const flowers: Flower[] = []
  const leaves: Leaf[] = []
  const pearls: Pearl[] = []
  let vine = 'M0 20'
  for (let x = 0; x <= w; x += 6) vine += `L${x} ${r2(20 + Math.sin(x / 22) * 5)}`
  for (let x = 6; x < w; x += 14 + rnd() * 8) {
    leaves.push({ x, y: 20 + Math.sin(x / 22) * 5, a: (rnd() > 0.5 ? -1 : 1) * (35 + rnd() * 40) + (rnd() > 0.5 ? 180 : 0), len: 6 + rnd() * 5 })
  }
  for (let x = 10; x < w; x += 18 + rnd() * 14) {
    flowers.push({ x: x + rnd() * 6, y: 20 + Math.sin(x / 22) * 5 + (rnd() - 0.5) * 12, r: 3.5 + rnd() * 3.6, rot: rnd() * 72, petals: 5 })
  }
  for (let x = 5; x < w; x += 10) pearls.push({ x, y: 41, r: 1.2 })
  let scallops = 'M0 36'
  for (let x = 0; x < w; x += 10) scallops += `Q${x + 5} 48 ${x + 10} 36`

  const body =
    `<rect x="0" y="4" width="${w}" height="32" fill="url(#n)"/>` +
    `<path d="M0 4H${w}" stroke="${THREAD}" stroke-width="0.6"/>` +
    `<path d="${scallops}" stroke="${THREAD}" stroke-width="0.7" fill="#fffdf9" fill-opacity="0.6"/>` +
    `<path d="${vine}" stroke="${THREAD}" stroke-width="0.7"/>` +
    gardenSvg({ flowers, leaves, pearls })
  return svgDoc(`0 0 ${w} 50`, w, 50, body, 'xMidYMid slice')
}

/** A horizontal strip of embroidered lace with a scalloped hem — a section divider. */
export function LaceBorder({ className = '', w = 600, seed = 11, flip = false }: { className?: string; w?: number; seed?: number; flip?: boolean }) {
  const src = useMemo(() => svgUrl(`border:${w}:${seed}`, () => borderSvg(w, seed)), [w, seed])
  return <LaceImage src={src} width={w} height={50} className={className} style={flip ? { transform: 'scaleY(-1)' } : undefined} />
}

/* ─────────────── lace posy ─────────────── */

function posySvg(seed: number) {
  const rnd = seeded(seed)
  const flowers: Flower[] = [{ x: 0, y: 0, r: 13, rot: 0, petals: 5 }]
  const leaves: Leaf[] = []
  const pearls: Pearl[] = []
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + rnd() * 0.4
    leaves.push({ x: Math.cos(a) * 12, y: Math.sin(a) * 12, a: (a * 180) / Math.PI, len: 14 + rnd() * 6 })
    flowers.push({ x: Math.cos(a + 0.5) * 22, y: Math.sin(a + 0.5) * 22, r: 5 + rnd() * 3, rot: rnd() * 72, petals: 5 })
    pearls.push({ x: Math.cos(a + 0.2) * 32, y: Math.sin(a + 0.2) * 32, r: 1.6 })
  }
  return svgDoc('-42 -42 84 84', 84, 84, gardenSvg({ flowers: flowers.reverse(), leaves, pearls }))
}

/** A small embroidered posy — used where a single ornament is needed. */
export function LacePosy({ className = '', seed = 5 }: { className?: string; seed?: number }) {
  const src = useMemo(() => svgUrl(`posy:${seed}`, () => posySvg(seed)), [seed])
  return <LaceImage src={src} width={84} height={84} className={className} />
}

/* ─────────────── satin bow ─────────────── */

/** Filters and gradients for the satin bow (it stays live SVG: the veil timeline unties it). Render once. */
export function LaceDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <filter id="satin-shadow" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="3" stdDeviation="3.2" floodColor="#5a452c" floodOpacity="0.28" />
        </filter>
        <linearGradient id="satin-v" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#e9dcc8" />
          <stop offset="0.28" stopColor="#fffdf8" />
          <stop offset="0.42" stopColor="#ffffff" />
          <stop offset="0.7" stopColor="#f1e6d6" />
          <stop offset="1" stopColor="#d9c7ab" />
        </linearGradient>
        <linearGradient id="satin-d" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fffefb" />
          <stop offset="0.35" stopColor="#f6eee2" />
          <stop offset="0.55" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dccbb0" />
        </linearGradient>
      </defs>
    </svg>
  )
}

/**
 * A tied satin bow. Parts carry class names so a timeline can untie it:
 * .bow-loop-l, .bow-loop-r, .bow-tail-l, .bow-tail-r, .bow-knot
 */
export function SatinBow({ className = '' }: { className?: string }) {
  const loop = 'M-9 -5C-38 -62 -112 -64 -106 -14C-102 20 -42 24 -9 7Z'
  const fold = 'M-9 -3C-30 -36 -74 -40 -84 -16C-62 -24 -34 -14 -9 4Z'
  const rim = 'M-9 -5C-38 -62 -112 -64 -106 -14'
  const tail = 'M-7 6C-20 32 -36 62 -60 96L-46 90L-38 104C-18 72 -6 40 4 10Z'
  return (
    <svg viewBox="-125 -75 250 190" className={className} aria-hidden="true">
      <g filter="url(#satin-shadow)">
        <path className="bow-tail-l" d={tail} fill="url(#satin-d)" stroke="#cdb898" strokeWidth="0.6" />
        <path className="bow-tail-r" d={tail} transform="scale(-1 1)" fill="url(#satin-d)" stroke="#cdb898" strokeWidth="0.6" />
        <g className="bow-loop-l">
          <path d={loop} fill="url(#satin-d)" stroke="#cdb898" strokeWidth="0.6" />
          <path d={fold} fill="#bfa682" fillOpacity="0.28" />
          <path d={rim} stroke="#fff" strokeOpacity="0.9" strokeWidth="1.4" fill="none" />
        </g>
        <g className="bow-loop-r" transform="scale(-1 1)">
          <path d={loop} fill="url(#satin-d)" stroke="#cdb898" strokeWidth="0.6" />
          <path d={fold} fill="#bfa682" fillOpacity="0.28" />
          <path d={rim} stroke="#fff" strokeOpacity="0.9" strokeWidth="1.4" fill="none" />
        </g>
        <g className="bow-knot">
          <rect x="-15" y="-15" width="30" height="31" rx="9" fill="url(#satin-v)" stroke="#cdb898" strokeWidth="0.6" />
          <path d="M-9 -9Q0 -13 9 -9" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <path d="M-6 3Q0 6 6 3" stroke="#bfa682" strokeOpacity="0.5" strokeWidth="1" strokeLinecap="round" fill="none" />
        </g>
      </g>
    </svg>
  )
}
