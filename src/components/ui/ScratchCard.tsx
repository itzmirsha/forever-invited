import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

interface ScratchCardProps {
  /** What lies under the foil. Always in the DOM, so screen readers read it. */
  children: ReactNode
  className?: string
  /** Fraction of the foil that must be cleared before it falls away. */
  threshold?: number
  /** Reveal from outside (e.g. a "reveal all" button). */
  revealed?: boolean
  onReveal?: () => void
  /** Short word printed on the foil. */
  label?: string
  /** Seed so each card's foil grain differs. */
  seed?: number
}

function css(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return v || fallback
}

/**
 * A metallic foil you scratch away with a finger or the mouse.
 * The foil is a <canvas>; scratching erases it (destination-out). Once enough is
 * cleared it dissolves on its own. Only the card itself captures the gesture.
 */
export function ScratchCard({ children, className = '', threshold = 0.5, revealed: forced, onReveal, label = 'Scratch', seed = 1 }: ScratchCardProps) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [revealed, setRevealed] = useState(false)
  const [touched, setTouched] = useState(false)
  const last = useRef<{ x: number; y: number } | null>(null)
  const moves = useRef(0)

  const reveal = useCallback(() => {
    setRevealed((was) => {
      if (!was) onReveal?.()
      return true
    })
  }, [onReveal])

  useEffect(() => {
    if (forced) reveal()
  }, [forced, reveal])

  // paint the foil
  useEffect(() => {
    const c = canvas.current
    const el = wrap.current
    if (!c || !el) return
    const paint = () => {
      if (revealed) return
      const { width, height } = el.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      c.width = Math.round(width * dpr)
      c.height = Math.round(height * dpr)
      const ctx = c.getContext('2d')
      if (!ctx) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const gold = css('--c-gold', '#b8955a')
      const champ = css('--c-champagne', '#e8dac0')
      const deep = css('--c-gold-deep', '#7f6233')

      // brushed metal: a diagonal sweep of light and shade
      const g = ctx.createLinearGradient(0, 0, width, height)
      g.addColorStop(0, deep)
      g.addColorStop(0.22, gold)
      g.addColorStop(0.42, champ)
      g.addColorStop(0.5, '#fffaf0')
      g.addColorStop(0.6, champ)
      g.addColorStop(0.8, gold)
      g.addColorStop(1, deep)
      ctx.fillStyle = g
      ctx.fillRect(0, 0, width, height)

      // fine grain + glitter
      let s = seed * 9301
      const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
      for (let i = 0; i < width * height * 0.06; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(60,40,10,0.14)'
        ctx.fillRect(rnd() * width, rnd() * height, 1, 1)
      }
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.5 + rnd() * 0.5})`
        const x = rnd() * width
        const y = rnd() * height
        const r = 0.6 + rnd() * 1.2
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
      }
      // engraved ring + label
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(width / 2, height / 2, Math.min(width, height) / 2 - 7, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = 'rgba(70,48,14,0.55)'
      ctx.font = `500 ${Math.max(9, width * 0.085)}px Jost, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.letterSpacing = '3px'
      ctx.fillText(label.toUpperCase(), width / 2, height / 2)
    }
    paint()
    // fonts may arrive after first paint
    document.fonts?.ready.then(() => !touched && paint())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed, label])

  const clearedRatio = () => {
    const c = canvas.current
    const ctx = c?.getContext('2d', { willReadFrequently: true })
    if (!c || !ctx) return 0
    const { data } = ctx.getImageData(0, 0, c.width, c.height)
    let clear = 0
    let total = 0
    // sample a grid inside the circle
    const step = 4 * 12
    for (let i = 3; i < data.length; i += step) {
      total++
      if (data[i] < 40) clear++
    }
    // the circle covers ~78.5% of the square; normalise so the threshold reads naturally
    return clear / total / 0.785
  }

  const scratch = (x: number, y: number) => {
    const c = canvas.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    const r = Math.max(14, c.getBoundingClientRect().width * 0.13)
    ctx.save()
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = r * 2
    ctx.beginPath()
    const from = last.current ?? { x, y }
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(x + 0.01, y)
    ctx.stroke()
    ctx.restore()
    last.current = { x, y }
    if (++moves.current % 6 === 0 && clearedRatio() > threshold) reveal()
  }

  const point = (e: React.PointerEvent) => {
    const rect = canvas.current!.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  return (
    <div ref={wrap} className={`scratch-card relative overflow-hidden rounded-full ${revealed ? 'is-revealed' : ''} ${className}`}>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="scratch-foil absolute inset-0 h-full w-full cursor-grab touch-none select-none"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          setTouched(true)
          last.current = null
          const p = point(e)
          scratch(p.x, p.y)
        }}
        onPointerMove={(e) => {
          // scratch while pressed — also when the press began just outside the circle
          if (!e.currentTarget.hasPointerCapture(e.pointerId) && !(e.buttons & 1)) return
          const p = point(e)
          scratch(p.x, p.y)
        }}
        onPointerUp={() => {
          last.current = null
          if (clearedRatio() > threshold) reveal()
        }}
        onPointerCancel={() => (last.current = null)}
        onPointerEnter={() => (last.current = null)}
      />
      <span aria-hidden="true" className="scratch-shine pointer-events-none absolute inset-0" />
    </div>
  )
}
