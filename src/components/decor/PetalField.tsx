import { useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'

interface Petal {
  x: number
  y: number
  size: number
  rot: number
  spin: number
  phase: number
  sway: number
  fall: number
  tilt: number
  color: string
  alpha: number
}

interface PetalFieldProps {
  className?: string
  /** Petals per 1000px of width (capped). */
  density?: number
  colors?: string[]
}

/**
 * A single <canvas> of drifting petals — no DOM node per particle.
 * Pauses off-screen and in background tabs; absent for reduced motion.
 */
export function PetalField({ className = '', density = 16, colors }: PetalFieldProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const canvas = ref.current
    if (!canvas || reduce) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const css = getComputedStyle(document.documentElement)
    const palette =
      colors ??
      ['--c-blush', '--c-champagne', '--c-blush', '--c-gold'].map((v) => css.getPropertyValue(v).trim() || '#ebcfc5')

    let w = 0
    let h = 0
    let petals: Petal[] = []
    let raf = 0
    let running = false
    let last = performance.now()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const spawn = (p?: Petal, top = false): Petal => {
      const n = p ?? ({} as Petal)
      n.x = Math.random() * w
      n.y = top ? -20 - Math.random() * 60 : Math.random() * h
      n.size = 5 + Math.random() * 7
      n.rot = Math.random() * Math.PI * 2
      n.spin = (Math.random() - 0.5) * 1.2
      n.phase = Math.random() * Math.PI * 2
      n.sway = 14 + Math.random() * 26
      n.fall = 14 + Math.random() * 22
      n.tilt = Math.random()
      n.color = palette[(Math.random() * palette.length) | 0]
      n.alpha = 0.45 + Math.random() * 0.4
      return n
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const target = Math.min(28, Math.max(8, Math.round((w / 1000) * density)))
      while (petals.length < target) petals.push(spawn())
      petals.length = target
    }

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      ctx.clearRect(0, 0, w, h)
      for (const p of petals) {
        p.phase += dt * 0.9
        p.y += p.fall * dt
        p.x += Math.sin(p.phase) * p.sway * dt
        p.rot += p.spin * dt
        if (p.y > h + 20) spawn(p, true)
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(p.phase + p.tilt * 3)))
        ctx.globalAlpha = p.alpha
        ctx.fillStyle = p.color
        ctx.beginPath()
        const s = p.size
        ctx.moveTo(0, -s)
        ctx.bezierCurveTo(s * 0.9, -s * 0.6, s * 0.7, s * 0.7, 0, s)
        ctx.bezierCurveTo(-s * 0.7, s * 0.7, -s * 0.9, -s * 0.6, 0, -s)
        ctx.fill()
        ctx.restore()
      }
      if (running) raf = requestAnimationFrame(draw)
    }

    const start = () => {
      if (running) return
      running = true
      last = performance.now()
      raf = requestAnimationFrame(draw)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    let visible = false
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && !document.hidden) start()
      else stop()
    })
    io.observe(canvas)
    const onVis = () => (document.hidden || !visible ? stop() : start())
    document.addEventListener('visibilitychange', onVis)

    return () => {
      stop()
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      petals = []
    }
  }, [reduce, density, colors])

  if (reduce) return null
  return <canvas ref={ref} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden="true" />
}
