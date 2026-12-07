/**
 * Pure geometry for the botanical illustration system.
 * No React, no DOM — shared by the UI components and the build-time
 * Open Graph image generator so both draw the exact same artwork.
 */

export type Pt = { x: number; y: number }

const r2 = (n: number) => Math.round(n * 100) / 100

/** Deterministic PRNG so illustrations are identical on every render. */
export function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Almond-shaped leaf pointing along +x from the origin. */
export function leafPath(len: number, wid: number) {
  const L = r2(len)
  const W = r2(wid)
  return `M0 0C${r2(L * 0.28)} ${-W} ${r2(L * 0.72)} ${-W} ${L} 0C${r2(L * 0.72)} ${W} ${r2(L * 0.28)} ${W} 0 0Z`
}

function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const u = 1 - t
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  }
}

function cubicTangent(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): number {
  const u = 1 - t
  const dx = 3 * u * u * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x)
  const dy = 3 * u * u * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y)
  return (Math.atan2(dy, dx) * 180) / Math.PI
}

export interface Leaf {
  x: number
  y: number
  angle: number
  d: string
}

export interface Branch {
  stem: string
  leaves: Leaf[]
  tip: Pt
  tipAngle: number
}

/**
 * A gently curving stem with alternating leaves.
 * `angle` is the overall direction in degrees (0 = right, -90 = up).
 */
export function branch(opts: {
  x: number
  y: number
  length: number
  angle: number
  bend?: number
  leaves?: number
  leafSize?: number
  seed?: number
}): Branch {
  const { x, y, length, angle, bend = 0.25, leaves = 7, leafSize = 1, seed = 1 } = opts
  const rnd = seeded(seed)
  const rad = (angle * Math.PI) / 180
  const dir = { x: Math.cos(rad), y: Math.sin(rad) }
  const nrm = { x: -dir.y, y: dir.x }
  const p0 = { x, y }
  const p3 = { x: x + dir.x * length, y: y + dir.y * length }
  const p1 = {
    x: x + dir.x * length * 0.33 + nrm.x * length * bend,
    y: y + dir.y * length * 0.33 + nrm.y * length * bend,
  }
  const p2 = {
    x: x + dir.x * length * 0.7 + nrm.x * length * bend * 0.6,
    y: y + dir.y * length * 0.7 + nrm.y * length * bend * 0.6,
  }
  const stem = `M${r2(p0.x)} ${r2(p0.y)}C${r2(p1.x)} ${r2(p1.y)} ${r2(p2.x)} ${r2(p2.y)} ${r2(p3.x)} ${r2(p3.y)}`

  const out: Leaf[] = []
  for (let i = 0; i < leaves; i++) {
    const t = 0.16 + (i / Math.max(1, leaves - 1)) * 0.78
    const pt = cubic(p0, p1, p2, p3, t)
    const tan = cubicTangent(p0, p1, p2, p3, t)
    const side = i % 2 === 0 ? 1 : -1
    const taper = 1 - t * 0.45
    const len = length * 0.2 * leafSize * taper * (0.85 + rnd() * 0.3)
    out.push({
      x: r2(pt.x),
      y: r2(pt.y),
      angle: r2(tan + side * (38 + rnd() * 14)),
      d: leafPath(len, len * 0.3),
    })
  }
  // terminal leaf
  const tipAngle = cubicTangent(p0, p1, p2, p3, 1)
  out.push({ x: r2(p3.x), y: r2(p3.y), angle: r2(tipAngle), d: leafPath(length * 0.17 * leafSize, length * 0.05 * leafSize) })
  return { stem, leaves: out, tip: p3, tipAngle }
}

/** Five/six-petal blossom centred on the origin. */
export function blossomPetals(radius: number, petals = 5): Leaf[] {
  return Array.from({ length: petals }, (_, i) => ({
    x: 0,
    y: 0,
    angle: r2((360 / petals) * i - 90),
    d: leafPath(radius, radius * 0.42),
  }))
}

/** Pointed Mughal-style arch in a w × h box; `shoulder` is where the curve starts (0–1 of h). */
export function archPath(w: number, h: number, shoulder = 0.34) {
  const s = h * shoulder
  return [
    `M0 ${r2(h)}`,
    `L0 ${r2(s)}`,
    `C0 ${r2(s * 0.42)} ${r2(w * 0.36)} ${r2(s * 0.3)} ${r2(w / 2)} 0`,
    `C${r2(w * 0.64)} ${r2(s * 0.3)} ${r2(w)} ${r2(s * 0.42)} ${r2(w)} ${r2(s)}`,
    `L${r2(w)} ${r2(h)}Z`,
  ].join('')
}

/** Arch outline without the bottom edge — for decorative frames. */
export function archOutline(w: number, h: number, shoulder = 0.34) {
  const s = h * shoulder
  return `M0 ${r2(h)}L0 ${r2(s)}C0 ${r2(s * 0.42)} ${r2(w * 0.36)} ${r2(s * 0.3)} ${r2(w / 2)} 0C${r2(w * 0.64)} ${r2(s * 0.3)} ${r2(w)} ${r2(s * 0.42)} ${r2(w)} ${r2(s)}L${r2(w)} ${r2(h)}`
}

/** Concentric ring of leaves, for mandalas. */
export function ring(count: number, radius: number, len: number, wid: number, offset = 0): Leaf[] {
  return Array.from({ length: count }, (_, i) => {
    const a = (360 / count) * i + offset
    const rad = (a * Math.PI) / 180
    return { x: r2(Math.cos(rad) * radius), y: r2(Math.sin(rad) * radius), angle: r2(a), d: leafPath(len, wid) }
  })
}

/** Four-point sparkle centred on the origin. */
export function sparklePath(r: number) {
  const k = r * 0.18
  return `M0 ${-r}C${k} ${-k} ${k} ${-k} ${r} 0C${k} ${k} ${k} ${k} 0 ${r}C${-k} ${k} ${-k} ${k} ${-r} 0C${-k} ${-k} ${-k} ${-k} 0 ${-r}Z`
}

/** Scalloped circle (marigold head) centred on the origin. */
export function scallopPath(r: number, lobes = 14, depth = 0.14) {
  const steps = lobes * 8
  let d = ''
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2
    const rr = r * (1 - depth * 0.5 + depth * 0.5 * Math.cos(a * lobes))
    d += `${i === 0 ? 'M' : 'L'}${r2(Math.cos(a) * rr)} ${r2(Math.sin(a) * rr)}`
  }
  return d + 'Z'
}

/** Paisley (mango) motif, roughly 100 × 140, tip at the top-right. */
export const PAISLEY =
  'M50 140C18 140 0 116 0 88C0 52 30 34 54 30C76 26 92 14 98 0C106 24 104 52 92 74C80 96 86 112 96 124C84 136 68 140 50 140Z'

/** Polar-sampled mandala petal ring as a single path (for lightweight rendering). */
export function petalRingPath(count: number, inner: number, outer: number) {
  let d = ''
  for (let i = 0; i < count; i++) {
    const a0 = (i / count) * Math.PI * 2
    const a1 = ((i + 0.5) / count) * Math.PI * 2
    const a2 = ((i + 1) / count) * Math.PI * 2
    const p = (a: number, r: number) => `${r2(Math.cos(a) * r)} ${r2(Math.sin(a) * r)}`
    d += `M${p(a0, inner)}Q${p(a0 + (a1 - a0) * 0.2, outer * 0.95)} ${p(a1, outer)}Q${p(a2 - (a2 - a1) * 0.2, outer * 0.95)} ${p(a2, inner)}`
  }
  return d
}

/** Regular star polygon with alternating outer/inner radii, centred on the origin. */
export function starPolygon(points: number, outer: number, inner: number, rotation = -90) {
  let d = ''
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = ((rotation + (180 / points) * i) * Math.PI) / 180
    d += `${i === 0 ? 'M' : 'L'}${r2(Math.cos(a) * r)} ${r2(Math.sin(a) * r)}`
  }
  return d + 'Z'
}

/** Eight-point star made of two overlapping squares (the classic khatim), centred on the origin. */
export function octagramPath(r: number) {
  const s = r2(r / Math.SQRT2)
  const R = r2(r)
  return `M${-s} ${-s}H${s}V${s}H${-s}Z M0 ${-R}L${R} 0L0 ${R}L${-R} 0Z`
}
