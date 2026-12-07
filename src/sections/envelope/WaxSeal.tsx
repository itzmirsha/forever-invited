import { useId, useMemo } from 'react'
import { seeded } from '../../decor/geometry'

/** Irregular, hand-poured wax outline. */
function blobPath(seed = 4) {
  const rnd = seeded(seed)
  const pts: string[] = []
  const n = 72
  const wobble = Array.from({ length: 9 }, () => rnd() * Math.PI * 2)
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const r =
      51 +
      Math.sin(a * 5 + wobble[0]) * 1.6 +
      Math.sin(a * 9 + wobble[1]) * 0.9 +
      Math.sin(a * 2 + wobble[2]) * 1.4 +
      (rnd() - 0.5) * 0.6
    pts.push(`${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`)
  }
  return `M${pts.join('L')}Z`
}

/** Wax seal with embossed initials. Purely decorative (the button around it carries the label). */
export function WaxSeal({ initials, className = '' }: { initials: [string, string]; className?: string }) {
  const id = useId().replace(/:/g, '')
  const blob = useMemo(() => blobPath(), [])
  const beads = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * Math.PI * 2
        return { x: Math.cos(a) * 34.5, y: Math.sin(a) * 34.5 }
      }),
    [],
  )

  return (
    <svg viewBox="-60 -60 120 120" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${id}-wax`} cx="38%" cy="32%" r="78%">
          <stop offset="0" style={{ stopColor: 'color-mix(in oklab, var(--c-wax) 62%, #fff)' }} />
          <stop offset="0.45" style={{ stopColor: 'var(--c-wax)' }} />
          <stop offset="1" style={{ stopColor: 'color-mix(in oklab, var(--c-wax) 62%, #000)' }} />
        </radialGradient>
        <radialGradient id={`${id}-well`} cx="60%" cy="66%" r="70%">
          <stop offset="0" style={{ stopColor: 'color-mix(in oklab, var(--c-wax) 88%, #fff)' }} />
          <stop offset="1" style={{ stopColor: 'color-mix(in oklab, var(--c-wax) 80%, #000)' }} />
        </radialGradient>
        <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="0.6" />
        </filter>
      </defs>

      {/* cast shadow */}
      <path d={blob} transform="translate(1.8 3.2)" fill="#000" opacity="0.32" filter={`url(#${id}-soft)`} />
      <path d={blob} fill={`url(#${id}-wax)`} />
      {/* raised rim highlight */}
      <path d={blob} fill="none" stroke="#fff" strokeOpacity="0.16" strokeWidth="1.2" transform="scale(0.94)" />

      {/* pressed well */}
      <circle r="39" fill={`url(#${id}-well)`} />
      <circle r="39" fill="none" stroke="#000" strokeOpacity="0.28" strokeWidth="1.6" transform="translate(-0.6 -0.8)" />
      <circle r="39" fill="none" stroke="#fff" strokeOpacity="0.2" strokeWidth="1" transform="translate(0.6 0.9)" />

      {beads.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r="1.05" fill="#fff" fillOpacity="0.22" />
      ))}

      {/* embossed initials: shadow, highlight, face */}
      <g fontFamily="var(--font-display)" fontWeight="500" textAnchor="middle">
        {[
          { dx: 0.7, dy: 0.9, fill: '#000', op: 0.38 },
          { dx: -0.5, dy: -0.6, fill: '#fff', op: 0.3 },
          { dx: 0, dy: 0, fill: 'color-mix(in oklab, var(--c-wax) 80%, #fff)', op: 1 },
        ].map((l, i) => (
          <g key={i} transform={`translate(${l.dx} ${l.dy})`} style={{ fill: l.fill }} opacity={l.op}>
            <text x="-18" y="9.5" fontSize="27">
              {initials[0]}
            </text>
            <text x="0" y="12" fontSize="19" fontFamily="var(--font-script)" fontWeight="400">
              &amp;
            </text>
            <text x="18.5" y="9.5" fontSize="27">
              {initials[1]}
            </text>
          </g>
        ))}
      </g>
    </svg>
  )
}
