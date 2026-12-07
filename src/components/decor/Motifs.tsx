import { motion } from 'motion/react'
import { useMemo } from 'react'
import { blossomPetals, PAISLEY, petalRingPath, ring, scallopPath, seeded, sparklePath } from '../../decor/geometry'
import { EASE, VIEWPORT } from '../../lib/motion'

/* ─────────────── Mehendi ─────────────── */

/** Henna-style mandala, drawn in currentColor. */
export function Mandala({ className = '' }: { className?: string }) {
  const leaves = useMemo(() => ring(16, 108, 44, 13), [])
  const inner = useMemo(() => ring(12, 34, 26, 8, 15), [])
  const dots = useMemo(() => Array.from({ length: 48 }, (_, i) => (i / 48) * Math.PI * 2), [])
  const center = useMemo(() => blossomPetals(26, 8), [])
  return (
    <svg viewBox="-200 -200 400 400" className={className} aria-hidden="true" fill="none" stroke="currentColor">
      <circle r="196" strokeWidth="0.8" />
      <circle r="188" strokeWidth="0.5" strokeDasharray="1 5" strokeLinecap="round" />
      <path d={petalRingPath(32, 150, 182)} strokeWidth="0.9" />
      <path d={petalRingPath(32, 150, 170)} strokeWidth="0.5" />
      {dots.map((a, i) => (
        <circle key={i} cx={Math.cos(a) * 140} cy={Math.sin(a) * 140} r="1.6" fill="currentColor" stroke="none" />
      ))}
      <circle r="130" strokeWidth="0.8" />
      {leaves.map((l, i) => (
        <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.angle + 180})`}>
          <path d={l.d} strokeWidth="0.9" fill="currentColor" fillOpacity="0.12" />
          <path d="M4 0H34" strokeWidth="0.5" />
        </g>
      ))}
      <circle r="66" strokeWidth="0.8" />
      <path d={petalRingPath(16, 66, 96)} strokeWidth="0.8" />
      {inner.map((l, i) => (
        <path key={i} d={l.d} transform={`translate(${l.x} ${l.y}) rotate(${l.angle})`} strokeWidth="0.7" />
      ))}
      {center.map((p, i) => (
        <path key={i} d={p.d} transform={`rotate(${p.angle})`} strokeWidth="0.8" fill="currentColor" fillOpacity="0.15" />
      ))}
      <circle r="5" fill="currentColor" stroke="none" />
    </svg>
  )
}

/** A row of paisleys, used as a henna border. */
export function PaisleyBorder({ className = '' }: { className?: string }) {
  return (
    <svg className={className} aria-hidden="true" width="100%" height="56">
      <defs>
        <pattern id="paisley-row" width="96" height="56" patternUnits="userSpaceOnUse">
          <path d={PAISLEY} transform="translate(18 6) scale(0.3)" fill="none" stroke="currentColor" strokeWidth="3" />
          <path d={PAISLEY} transform="translate(66 50) scale(0.3) rotate(180)" fill="none" stroke="currentColor" strokeWidth="3" />
          <circle cx="48" cy="28" r="1.6" fill="currentColor" />
          <circle cx="0" cy="28" r="1" fill="currentColor" />
          <circle cx="96" cy="28" r="1" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="56" fill="url(#paisley-row)" />
    </svg>
  )
}

/* ─────────────── Haldi ─────────────── */

const MARIGOLD = scallopPath(11, 16, 0.22)
const MARIGOLD_IN = scallopPath(6.5, 12, 0.25)

/** A hanging string of marigolds that sways gently. */
export function MarigoldStrand({ length, className = '', delay = 0, deep = false }: { length: number; className?: string; delay?: number; deep?: boolean }) {
  const count = Math.max(3, Math.floor((length - 30) / 24))
  const fill = deep ? 'color-mix(in oklab, var(--c-saffron) 62%, var(--c-wax))' : 'var(--c-saffron)'
  return (
    <svg
      width="30"
      height={length + 24}
      viewBox={`-15 0 30 ${length + 24}`}
      className={`origin-top ${className}`}
      style={{ animation: `sway ${5.5 + (delay % 2)}s var(--ease-silk) ${-delay}s infinite` }}
      aria-hidden="true"
    >
      <line x1="0" y1="0" x2="0" y2={length} stroke="var(--c-gold-deep)" strokeWidth="0.8" opacity="0.6" />
      {Array.from({ length: count }, (_, i) => {
        const y = 16 + i * 24
        return (
          <g key={i} transform={`translate(0 ${y}) rotate(${i * 23})`}>
            <path d={MARIGOLD} style={{ fill }} />
            <path d={MARIGOLD_IN} fill="#000" opacity="0.12" />
            <circle r="2" fill="var(--c-gold-deep)" opacity="0.6" />
          </g>
        )
      })}
      <path
        d={`M0 ${length + 2}l-5 10h10z`}
        fill="var(--c-gold)"
        stroke="var(--c-gold-deep)"
        strokeWidth="0.6"
      />
    </svg>
  )
}

/** Sun disc with slowly turning rays. */
export function SunDisc({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="-200 -200 400 400" className={`spin-slow ${className}`} aria-hidden="true">
      <circle r="120" fill="var(--c-saffron)" opacity="0.22" />
      <circle r="150" fill="none" stroke="var(--c-saffron)" strokeOpacity="0.45" strokeWidth="0.8" />
      <g>
        <path d={petalRingPath(36, 160, 196)} fill="none" stroke="var(--c-saffron)" strokeOpacity="0.55" strokeWidth="0.8" />
      </g>
    </svg>
  )
}

/* ─────────────── Ceremony ─────────────── */

/** Oil lamp with a living flame. */
export function Diya({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="diya-glow">
          <stop offset="0" stopColor="#FFD58A" stopOpacity="0.85" />
          <stop offset="0.4" stopColor="#F2A93B" stopOpacity="0.25" />
          <stop offset="1" stopColor="#F2A93B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="diya-bowl" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--c-gold)' }} />
          <stop offset="1" style={{ stopColor: 'var(--c-gold-deep)' }} />
        </linearGradient>
      </defs>
      <circle cx="60" cy="48" r="46" fill="url(#diya-glow)" className="origin-[60px_52px] animate-[flicker_2.6s_ease-in-out_infinite]" />
      <g className="origin-[60px_66px] animate-[flicker_1.8s_ease-in-out_infinite]">
        <path d="M60 30C69 44 71 54 60 66C49 54 51 44 60 30Z" fill="#F4B34A" />
        <path d="M60 42C65 50 65 56 60 63C55 56 55 50 60 42Z" fill="#FFE7B0" />
      </g>
      <path d="M58.5 64h3v6h-3z" fill="var(--c-ink)" opacity="0.6" />
      <path d="M14 70Q60 112 106 70Q60 80 14 70Z" fill="url(#diya-bowl)" />
      <path d="M14 70Q60 80 106 70" fill="none" stroke="#FFE7B0" strokeOpacity="0.5" strokeWidth="1" />
      <path d="M40 86Q60 94 80 86" fill="none" stroke="#000" strokeOpacity="0.15" strokeWidth="1" />
    </svg>
  )
}

/** Seven linked steps — a quiet nod to the seven vows. */
export function SevenSteps({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 24" className={className} aria-hidden="true" fill="none">
      <motion.path
        d="M10 12H270"
        stroke="var(--c-gold)"
        strokeWidth="0.8"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 1.8, ease: EASE }}
      />
      {Array.from({ length: 7 }, (_, i) => (
        <motion.circle
          key={i}
          cx={10 + i * (260 / 6)}
          cy="12"
          r={i === 3 ? 6 : 4}
          fill="var(--c-paper)"
          stroke="var(--c-gold-deep)"
          strokeWidth="0.9"
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.6, delay: 0.3 + i * 0.18, ease: EASE }}
        />
      ))}
    </svg>
  )
}

/* ─────────────── Reception ─────────────── */

function quad(p0: number[], p1: number[], p2: number[], t: number) {
  const u = 1 - t
  return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]
}

/** Festoon lights draped across the top of a section. */
export function StringLights({ className = '', swags = 3 }: { className?: string; swags?: number }) {
  const bulbs = useMemo(() => {
    const out: { x: number; y: number; d: number }[] = []
    const w = 100 / swags
    for (let s = 0; s < swags; s++) {
      const p0 = [s * w, 4]
      const p2 = [(s + 1) * w, 4]
      const p1 = [(s + 0.5) * w, 92]
      for (let i = 1; i < 9; i++) {
        const [x, y] = quad(p0, p1, p2, i / 9)
        out.push({ x, y, d: ((s * 9 + i) * 0.37) % 3 })
      }
    }
    return out
  }, [swags])
  const wire = Array.from({ length: swags }, (_, s) => {
    const w = 100 / swags
    return `M${s * w} 4Q${(s + 0.5) * w} 92 ${(s + 1) * w} 4`
  }).join('')

  return (
    <div className={`pointer-events-none relative h-28 md:h-40 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d={wire} fill="none" stroke="var(--c-champagne)" strokeOpacity="0.35" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
      {bulbs.map((b, i) => (
        <span
          key={i}
          className="absolute block size-2 -translate-x-1/2 rounded-full bg-[#FFE2A8] shadow-[0_0_12px_4px_rgba(255,210,140,.45)] md:size-2.5"
          style={{ left: `${b.x}%`, top: `calc(${b.y * 0.5}% + 2px)`, animation: `twinkle 3.2s ease-in-out ${-b.d}s infinite` }}
        />
      ))}
    </div>
  )
}

/** A quiet field of four-point stars. */
export function StarField({ count = 26, seed = 7, className = '' }: { count?: number; seed?: number; className?: string }) {
  const stars = useMemo(() => {
    const rnd = seeded(seed)
    return Array.from({ length: count }, () => ({
      x: rnd() * 100,
      y: rnd() * 100,
      s: 4 + rnd() * 9,
      d: rnd() * 4,
      t: 2.6 + rnd() * 3,
    }))
  }, [count, seed])
  const path = sparklePath(10)
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden="true">
      {stars.map((s, i) => (
        <svg
          key={i}
          viewBox="-10 -10 20 20"
          className="absolute"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animation: `twinkle ${s.t}s ease-in-out ${-s.d}s infinite` }}
        >
          <path d={path} fill="var(--c-champagne)" />
        </svg>
      ))}
    </div>
  )
}

export function Crescent({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="moon-glow">
          <stop offset="0.5" stopColor="#FFF3D6" stopOpacity="0.25" />
          <stop offset="1" stopColor="#FFF3D6" stopOpacity="0" />
        </radialGradient>
        <mask id="moon-cut">
          <rect width="100" height="100" fill="#fff" />
          <circle cx="60" cy="42" r="26" fill="#000" />
        </mask>
      </defs>
      <circle cx="50" cy="50" r="48" fill="url(#moon-glow)" />
      <circle cx="50" cy="50" r="28" fill="#F6E7C8" mask="url(#moon-cut)" />
    </svg>
  )
}
