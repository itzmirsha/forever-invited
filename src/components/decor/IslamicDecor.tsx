import { useId, useMemo } from 'react'
import { octagramPath, starPolygon } from '../../decor/geometry'

/**
 * Ornaments for the `islamic` motif: geometric stars, a tiled star field,
 * hanging lanterns (fanoos) and a turning rosette. All decorative (aria-hidden).
 */

/** Eight-point star ornament (khatim), in currentColor. */
export function EightStar({ className = '', filled = false }: { className?: string; filled?: boolean }) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden="true" fill="none" stroke="currentColor">
      <path d={octagramPath(46)} strokeWidth="1.6" fill={filled ? 'currentColor' : 'none'} fillOpacity="0.08" vectorEffect="non-scaling-stroke" />
      <path d={octagramPath(30)} transform="rotate(22.5)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      <circle r="9" fill="currentColor" stroke="none" />
    </svg>
  )
}

/** Interlaced eight-point star lattice, tiled. Stroke follows currentColor. */
export function GeometricField({ className = '', size = 72 }: { className?: string; size?: number }) {
  const id = useId().replace(/:/g, '')
  const h = size / 2
  const r = size * 0.24
  return (
    <svg className={className} aria-hidden="true" width="100%" height="100%">
      <defs>
        <pattern id={`geo-${id}`} width={size} height={size} patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="0.8">
            <path d={octagramPath(r)} transform={`translate(${h} ${h})`} />
            <path d={octagramPath(r * 0.55)} transform={`translate(${h} ${h}) rotate(22.5)`} />
            {/* interlace lines running to the neighbouring tiles */}
            <path d={`M${h} ${h - r}V0M${h} ${h + r}V${size}M${h - r} ${h}H0M${h + r} ${h}H${size}`} />
            <path d={octagramPath(r * 0.5)} />
            <path d={octagramPath(r * 0.5)} transform={`translate(${size} 0)`} />
            <path d={octagramPath(r * 0.5)} transform={`translate(0 ${size})`} />
            <path d={octagramPath(r * 0.5)} transform={`translate(${size} ${size})`} />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#geo-${id})`} />
    </svg>
  )
}

/** Concentric geometric rosette; turns slowly via CSS. */
export function Rosette({ className = '', spin = true }: { className?: string; spin?: boolean }) {
  const dots = useMemo(() => Array.from({ length: 48 }, (_, i) => (i / 48) * Math.PI * 2), [])
  return (
    <svg viewBox="-200 -200 400 400" className={`${spin ? 'spin-slow' : ''} ${className}`} aria-hidden="true" fill="none" stroke="currentColor">
      {/* the whole <svg> turns (composited) — the drawing is never repainted */}
      <g>
        <circle r="196" strokeWidth="0.8" />
        <circle r="186" strokeWidth="0.5" strokeDasharray="1 6" strokeLinecap="round" />
        {dots.map((a, i) => (
          <circle key={i} cx={Math.cos(a) * 172} cy={Math.sin(a) * 172} r="1.7" fill="currentColor" stroke="none" />
        ))}
        <path d={octagramPath(158)} strokeWidth="0.9" />
        <path d={octagramPath(158)} transform="rotate(22.5)" strokeWidth="0.9" />
        <circle r="112" strokeWidth="0.8" />
        <path d={starPolygon(16, 108, 78)} strokeWidth="0.8" fill="currentColor" fillOpacity="0.06" />
        <path d={octagramPath(66)} strokeWidth="0.9" />
        <path d={octagramPath(66)} transform="rotate(22.5)" strokeWidth="0.6" />
        <circle r="30" strokeWidth="0.8" />
        <path d={starPolygon(8, 26, 12)} fill="currentColor" fillOpacity="0.2" strokeWidth="0.6" />
      </g>
    </svg>
  )
}

/** A hanging brass lantern with a softly breathing light. */
export function Lantern({ className = '', drop = 40, delay = 0 }: { className?: string; drop?: number; delay?: number }) {
  const id = useId().replace(/:/g, '')
  const top = drop
  return (
    <svg
      viewBox={`0 0 60 ${top + 112}`}
      className={`origin-top ${className}`}
      style={{ animation: `sway ${6 + (delay % 2)}s var(--ease-silk) ${-delay}s infinite` }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`lg-${id}`}>
          <stop offset="0" stopColor="#FFE3A3" stopOpacity="0.9" />
          <stop offset="0.45" stopColor="#F2B957" stopOpacity="0.28" />
          <stop offset="1" stopColor="#F2B957" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`lb-${id}`} x1="0" x2="1">
          <stop offset="0" style={{ stopColor: 'var(--c-gold-deep)' }} />
          <stop offset="0.5" style={{ stopColor: 'var(--c-gold)' }} />
          <stop offset="1" style={{ stopColor: 'var(--c-gold-deep)' }} />
        </linearGradient>
      </defs>
      <line x1="30" y1="0" x2="30" y2={top - 6} stroke="var(--c-gold)" strokeWidth="0.8" strokeDasharray="2 2" />
      <circle cx="30" cy={top - 3} r="3" fill="none" stroke="var(--c-gold)" strokeWidth="1" />
      <g transform={`translate(0 ${top})`}>
        <circle cx="30" cy="48" r="46" fill={`url(#lg-${id})`} className="origin-[30px_48px] animate-[flicker_3.4s_ease-in-out_infinite]" />
        {/* dome & crown */}
        <path d="M30 0L33 6H27Z" fill={`url(#lb-${id})`} />
        <path d="M17 18Q30 2 43 18Z" fill={`url(#lb-${id})`} />
        <rect x="15" y="18" width="30" height="4" rx="1" fill={`url(#lb-${id})`} />
        {/* body */}
        <path d="M16 22H44L49 36V66L44 80H16L11 66V36Z" fill="#FFE7B4" fillOpacity="0.55" stroke={`url(#lb-${id})`} strokeWidth="1.6" />
        {/* arched window panes */}
        {[19, 27, 35].map((x, i) => (
          <path
            key={i}
            d={`M${x} 70V40Q${x + 3} 33 ${x + 6} 40V70Z`}
            fill="#FFD77F"
            fillOpacity={i === 1 ? 0.95 : 0.7}
            stroke="var(--c-gold-deep)"
            strokeWidth="0.7"
          />
        ))}
        <path d="M11 36H49M11 66H49" stroke="var(--c-gold-deep)" strokeWidth="0.8" />
        {/* base & finial */}
        <rect x="15" y="80" width="30" height="4" rx="1" fill={`url(#lb-${id})`} />
        <path d="M20 84Q30 96 40 84Z" fill={`url(#lb-${id})`} />
        <path d="M30 92L32.5 100L30 108L27.5 100Z" fill="var(--c-gold)" />
      </g>
    </svg>
  )
}

/** The opening invocation (e.g. the Bismillah) set in Arabic calligraphy. */
export function Blessing({
  text,
  lang,
  dir = 'rtl',
  translation,
  className = '',
}: {
  text: string
  lang: string
  dir?: 'rtl' | 'ltr'
  translation?: string
  className?: string
}) {
  return (
    <p className={className}>
      <span lang={lang} dir={dir} className="arabic block" title={translation}>
        {text}
      </span>
      {translation && <span className="sr-only"> — {translation}</span>}
    </p>
  )
}
