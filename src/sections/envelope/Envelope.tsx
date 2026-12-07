import { gsap } from 'gsap'
import { useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { wedding } from '../../config'
import { useInvitation } from '../../context/InvitationContext'
import { dateParts } from '../../lib/date'
import { blossomPetals, branch } from '../../decor/geometry'
import { BotanicalSpray } from '../../components/decor/Botanical'
import { PetalField } from '../../components/decor/PetalField'
import { FloralSpray } from '../../components/decor/Florals'
import { Blessing, EightStar, GeometricField, Lantern } from '../../components/decor/IslamicDecor'
import { isIslamic } from '../../lib/motif'
import { WaxSeal } from './WaxSeal'
import './envelope.css'

type Phase = 'idle' | 'opening' | 'done'

const { couple, invitation, timezone, meta } = wedding
const d = dateParts(wedding.date, timezone, meta.locale)

/** Symmetric sprig printed at the top of the card. */
function CardSprig({ className }: { className?: string }) {
  const parts = useMemo(
    () => [
      branch({ x: 100, y: 40, length: 84, angle: 194, bend: -0.12, leaves: 6, leafSize: 1.1, seed: 4 }),
      branch({ x: 100, y: 40, length: 84, angle: -14, bend: 0.12, leaves: 6, leafSize: 1.1, seed: 4 }),
    ],
    [],
  )
  const petals = useMemo(() => blossomPetals(9, 5), [])
  return (
    <svg viewBox="0 0 200 60" className={className} aria-hidden="true" fill="none">
      {parts.map((b, i) => (
        <g key={i}>
          <path d={b.stem} stroke="var(--c-gold)" strokeWidth="1" strokeLinecap="round" />
          {b.leaves.map((l, j) => (
            <path
              key={j}
              d={l.d}
              transform={`translate(${l.x} ${l.y}) rotate(${l.angle})`}
              fill="var(--c-sage)"
              fillOpacity="0.35"
              stroke="var(--c-gold)"
              strokeWidth="0.7"
            />
          ))}
        </g>
      ))}
      <g transform="translate(100 38)">
        {petals.map((p, i) => (
          <path key={i} d={p.d} transform={`rotate(${p.angle})`} fill="var(--c-blush)" stroke="var(--c-gold)" strokeWidth="0.7" />
        ))}
        <circle r="2.2" fill="var(--c-gold)" />
      </g>
    </svg>
  )
}

/**
 * The signature opening, choreographed with a single GSAP timeline (≈4.2s, skippable):
 *
 *   press & crack the seal → the flap lifts on its hinge (the paper flexes, light rolls
 *   off it and the patterned liner turns into the light) → warm light spills from inside
 *   → the card slides out between back panel and pocket → the envelope drops away →
 *   the card comes forward, its print dissolves, and it grows into the page itself.
 */
export function Envelope() {
  const { markOpened, returning, guestName, music } = useInvitation()
  const reduce = useReducedMotion()
  const [phase, setPhase] = useState<Phase>('idle')

  const root = useRef<HTMLDivElement>(null)
  const tilt = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const cardInner = useRef<HTMLDivElement>(null)
  const flap = useRef<HTMLDivElement>(null)
  const sheen = useRef<HTMLDivElement>(null)
  const sealL = useRef<HTMLDivElement>(null)
  const sealR = useRef<HTMLDivElement>(null)
  const sealGroup = useRef<HTMLDivElement>(null)
  const openBtn = useRef<HTMLButtonElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const ambient = useRef<gsap.core.Tween | null>(null)
  const revealed = useRef(false)

  const reveal = useCallback(() => {
    if (revealed.current) return
    revealed.current = true
    markOpened()
  }, [markOpened])

  const finish = useCallback(() => {
    reveal()
    setPhase('done')
    requestAnimationFrame(() => document.getElementById('hero')?.focus({ preventScroll: true }))
  }, [reveal])

  // Lock scroll beneath the overlay and start the page at the top.
  useLayoutEffect(() => {
    if (phase === 'done') return
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    window.scrollTo(0, 0)
    return () => {
      html.style.overflow = prev
    }
  }, [phase])

  useEffect(() => {
    openBtn.current?.focus({ preventScroll: true })
    return () => {
      tl.current?.kill()
    }
  }, [])

  // Living light: pointer tilt + sheen on desktop; a slow drifting sheen on touch.
  useEffect(() => {
    if (reduce || phase !== 'idle' || !stage.current || !sheen.current) return
    const light = { x: 30, y: 22 }
    const paint = () => {
      sheen.current?.style.setProperty('--lx', `${light.x}%`)
      sheen.current?.style.setProperty('--ly', `${light.y}%`)
    }
    paint()

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!fine) {
      ambient.current = gsap.to(light, { x: 70, y: 38, duration: 5.5, ease: 'sine.inOut', yoyo: true, repeat: -1, onUpdate: paint })
      return () => {
        ambient.current?.kill()
      }
    }

    const rx = gsap.quickTo(stage.current, 'rotationX', { duration: 0.9, ease: 'power3.out' })
    const ry = gsap.quickTo(stage.current, 'rotationY', { duration: 0.9, ease: 'power3.out' })
    const lx = gsap.quickTo(light, 'x', { duration: 0.9, ease: 'power3.out', onUpdate: paint })
    const ly = gsap.quickTo(light, 'y', { duration: 0.9, ease: 'power3.out', onUpdate: paint })
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1
      const ny = (e.clientY / window.innerHeight) * 2 - 1
      ry(nx * 7)
      rx(-ny * 5)
      lx(50 + nx * 38)
      ly(32 + ny * 30)
    }
    const onLeave = () => {
      rx(0)
      ry(0)
    }
    window.addEventListener('pointermove', onMove)
    document.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [reduce, phase])

  const open = () => {
    if (phase !== 'idle') return
    setPhase('opening')
    ambient.current?.kill()
    if (music.enabled && wedding.music.startOnOpen) music.play()

    const q = gsap.utils.selector(root)

    if (reduce) {
      tl.current = gsap
        .timeline({ onComplete: finish })
        .call(reveal, [], 0)
        .to(root.current, { opacity: 0, duration: 0.6, ease: 'power1.out' }, 0)
      return
    }

    // Freeze the idle float where it is so nothing jumps.
    const t = tilt.current!
    const translate = getComputedStyle(t).translate
    t.classList.remove('is-idle')
    t.style.translate = translate === 'none' ? '0 0' : translate

    tl.current = gsap
      .timeline({ defaults: { ease: 'power3.inOut' }, onComplete: finish })
      // 0 · the room settles: interface steps aside, the envelope squares up to the viewer
      .to(q('[data-env-ui]'), { opacity: 0, y: 8, duration: 0.45, ease: 'power2.out', stagger: 0.03 }, 0)
      .to(stage.current, { rotationX: 0, rotationY: 0, duration: 0.6, ease: 'power2.out' }, 0)
      .to(t, { translate: '0 0', duration: 0.6, ease: 'power2.out' }, 0)
      .to(sheen.current, { opacity: 0, duration: 0.6 }, 0)
      .to(t, { y: () => t.offsetHeight * (window.innerHeight > window.innerWidth ? 0.27 : 0.2), duration: 1.2, ease: 'power2.inOut' }, 0.35)
      // 0.08 · the seal is pressed…
      .to(sealGroup.current, { scale: 1.07, duration: 0.2, ease: 'power2.out' }, 0.08)
      // 0.3 · …and cracks apart, the tucked sprigs falling with it
      .to(sealL.current, { x: '-38%', y: '30%', rotation: -28, opacity: 0, duration: 0.75, ease: 'power2.in' }, 0.3)
      .to(sealR.current, { x: '38%', y: '38%', rotation: 24, opacity: 0, duration: 0.75, ease: 'power2.in' }, 0.3)
      .to(q('.env-seal-sprig'), { y: 60, rotation: '+=25', opacity: 0, duration: 0.8, ease: 'power2.in', stagger: 0.06 }, 0.32)
      // 0.45 · the flap lifts; the paper flexes and the light rolls across it
      .to(flap.current, { rotationX: 180, duration: 1.0, ease: 'power2.inOut' }, 0.45)
      .to(flap.current, { keyframes: { scaleY: [1, 0.94, 1], ease: 'sine.inOut' }, duration: 1.0 }, 0.45)
      .to(q('.env-flap-front .env-shade'), { opacity: 0.38, duration: 0.5, ease: 'power1.in' }, 0.45)
      .to(q('.env-flap-back .env-shade'), { opacity: 0, duration: 0.55, ease: 'power1.out' }, 0.95)
      .to(q('.env-flap-shadow'), { opacity: 0, duration: 0.4 }, 0.45)
      .set(flap.current, { zIndex: 1 }, 0.95)
      // 0.7 · warm light spills from inside
      .to(q('.env-glow'), { opacity: 1, duration: 0.9, ease: 'power2.out' }, 0.75)
      // 1.1 · the card slides up out of the pocket, with a slight hand-pulled tilt
      .to(card.current, { yPercent: -58, rotation: -1.2, duration: 1.1, ease: 'power3.out' }, 1.1)
      .to(q('.env-card-shade'), { opacity: 0, duration: 0.8, ease: 'power1.out' }, 1.25)
      .to(q('.env-glow'), { scale: 1.15, duration: 1.2, ease: 'sine.inOut' }, 1.2)
      // 2.0 · the envelope drops away; the card comes forward to the centre
      .set(card.current, { zIndex: 6 }, 2.0)
      .to(q('[data-env-part]'), { y: () => window.innerHeight * 0.8, rotation: 4, opacity: 0, duration: 0.95, ease: 'power2.in' }, 2.0)
      .to(q('.env-glow'), { opacity: 0, duration: 0.6 }, 2.0)
      .to(
        card.current,
        {
          yPercent: 0,
          y: () => {
            const r = tilt.current!.getBoundingClientRect()
            return window.innerHeight / 2 - (r.top + r.height / 2)
          },
          rotation: 0,
          scale: 1.05,
          boxShadow: '0 1px 2px rgba(40,28,10,.12), 0 34px 60px -34px rgba(30,20,6,.5)',
          duration: 0.9,
        },
        2.0,
      )
      // 2.9 · after a beat to read it, the print dissolves and the card becomes the page
      .to(cardInner.current, { opacity: 0, scale: 0.97, duration: 0.5, ease: 'power2.in' }, 3.0)
      .to(
        card.current,
        {
          scale: () => {
            const r = card.current!.getBoundingClientRect()
            const s = Number(gsap.getProperty(card.current, 'scale')) || 1
            return (Math.max(window.innerWidth / (r.width / s), window.innerHeight / (r.height / s)) * 1.1)
          },
          boxShadow: '0 0 0 rgba(0,0,0,0)',
          borderRadius: 0,
          duration: 0.95,
          ease: 'power3.inOut',
        },
        3.05,
      )
      .to(q('.env-backdrop'), { opacity: 0, duration: 0.6 }, 3.25)
      .call(reveal, [], 3.55)
      .to(root.current, { opacity: 0, duration: 0.55, ease: 'power1.out' }, 3.65)

    // Dev-only handle for frame-by-frame review of the choreography.
    if (import.meta.env.DEV) (window as unknown as { __envTl?: gsap.core.Timeline }).__envTl = tl.current
  }

  const skip = () => {
    tl.current?.kill()
    ambient.current?.kill()
    setPhase('opening')
    reveal()
    gsap.to(root.current, { opacity: 0, duration: reduce ? 0.2 : 0.5, ease: 'power1.out', onComplete: finish })
  }

  if (phase === 'done') return null

  const guest = guestName ?? invitation.defaultGuest
  const idle = phase === 'idle'

  return (
    <div ref={root} className="env-overlay" role="dialog" aria-modal="true" aria-labelledby="env-title" aria-describedby="env-desc">
      <div className="env-backdrop" aria-hidden="true">
        {isIslamic ? (
          <>
            <GeometricField className="absolute inset-0 text-champagne/[0.07] [mask-image:radial-gradient(ellipse_at_center,transparent_30%,#000_85%)]" />
            <Lantern drop={30} delay={0.4} className="absolute left-[7%] top-0 w-10 opacity-90 md:left-[14%] md:w-14" />
            <Lantern drop={90} delay={1.3} className="absolute left-[19%] top-0 hidden w-10 opacity-80 md:block" />
            <Lantern drop={60} delay={0.9} className="absolute right-[7%] top-0 w-10 opacity-90 md:right-[14%] md:w-14" />
            <Lantern drop={110} delay={1.7} className="absolute right-[19%] top-0 hidden w-10 opacity-80 md:block" />
          </>
        ) : (
          <>
            <BotanicalSpray tone="champagne" grow={false} seed={5} className="absolute -bottom-6 -left-8 w-[46vmin] max-w-80 opacity-20" />
            <BotanicalSpray tone="champagne" grow={false} seed={9} className="absolute -right-8 -top-6 w-[46vmin] max-w-80 rotate-180 opacity-20" />
          </>
        )}
        {isIslamic && (
          <>
            <FloralSpray play delay={0.3} seed={3} className="absolute -bottom-3 -left-4 w-[min(40vw,17rem)] opacity-90" />
            <FloralSpray play delay={0.5} seed={19} flip className="absolute -bottom-3 -right-4 w-[min(40vw,17rem)] opacity-90" />
          </>
        )}
        <PetalField density={9} className="opacity-60" />
      </div>

      <button
        type="button"
        onClick={skip}
        data-env-ui
        className="eyebrow absolute right-3 top-[calc(var(--safe-top)+0.75rem)] z-10 px-3 py-3 text-ivory/70 transition-colors hover:text-ivory md:right-8 md:top-6"
      >
        {returning ? 'Welcome back · Skip' : 'Skip intro'}
      </button>

      <header data-env-ui className="text-center">
        <p className="eyebrow env-date-line">
          <span>
            {d.day} · {d.monthNumber} · {d.year}
          </span>
        </p>
        <h1 id="env-title" className="sr-only">
          An invitation for {guest} from {couple.partnerOne.firstName} and {couple.partnerTwo.firstName}
        </h1>
      </header>

      <div ref={tilt} className={`env-tilt ${idle && !reduce ? 'is-idle' : ''}`}>
        <div ref={stage} className="env-stage">
          <div className="env-ground" data-env-part aria-hidden="true" />

          {/* inside of the envelope */}
          <div className="env-layer env-back" data-env-part aria-hidden="true">
            <div className="env-liner" />
          </div>
          <div className="env-layer env-glow" aria-hidden="true" />

          {/* the invitation card */}
          <div ref={card} className="env-layer env-card" aria-hidden="true">
            <div ref={cardInner} className="env-card-inner">
              {invitation.blessing ? (
                <Blessing {...invitation.blessing} className="env-card-blessing" />
              ) : (
                <CardSprig className="env-card-sprig" />
              )}
              <p className="env-card-eyebrow">{invitation.eyebrow}</p>
              <p className="env-card-names">
                <span>{couple.partnerOne.firstName}</span>
                <span className="amp">&amp;</span>
                <span>{couple.partnerTwo.firstName}</span>
              </p>
              <p className="env-card-rule">
                <span />
              </p>
              <p className="env-card-date">
                {d.weekday}, {d.day} {d.month} {d.year}
              </p>
              <p className="env-card-eyebrow">{wedding.locationLabel}</p>
            </div>
            <div className="env-card-shade" />
          </div>

          {/* front pocket: two side folds under a bottom fold, gilded at the opening */}
          <div className="env-layer env-pocket" data-env-part aria-hidden="true">
            <svg className="env-pocket-folds" viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <linearGradient id="env-pl" x1="0" x2="1" y1="0" y2="0.3">
                  <stop offset="0" style={{ stopColor: 'color-mix(in oklab, var(--c-champagne) 90%, #fff)' }} />
                  <stop offset="1" style={{ stopColor: 'color-mix(in oklab, var(--c-champagne) 94%, #000)' }} />
                </linearGradient>
                <linearGradient id="env-pr" x1="1" x2="0" y1="0" y2="0.3">
                  <stop offset="0" style={{ stopColor: 'color-mix(in oklab, var(--c-champagne) 95%, #000)' }} />
                  <stop offset="1" style={{ stopColor: 'color-mix(in oklab, var(--c-champagne) 88%, #000)' }} />
                </linearGradient>
                <linearGradient id="env-pb" x1="0" x2="0.15" y1="0" y2="1">
                  <stop offset="0" style={{ stopColor: 'color-mix(in oklab, var(--c-champagne) 86%, #fff)' }} />
                  <stop offset="1" style={{ stopColor: 'var(--c-champagne)' }} />
                </linearGradient>
              </defs>
              <polygon points="0,0 52,54 0,100" fill="url(#env-pl)" />
              <polygon points="100,0 48,54 100,100" fill="url(#env-pr)" />
              <path d="M0 0L52 54M100 0L48 54" stroke="var(--c-gold)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" opacity="0.9" />
              <path d="M0 100L46.2 50.6Q50 46.6 53.8 50.6L100 100Z" fill="rgba(40,25,5,.16)" transform="translate(0 -1)" />
              <path d="M0 100L46.2 50.6Q50 46.6 53.8 50.6L100 100Z" fill="url(#env-pb)" />
              <path
                d="M0 100L46.2 50.6Q50 46.6 53.8 50.6L100 100"
                fill="none"
                stroke="rgba(255,255,255,.6)"
                strokeWidth="0.8"
                vectorEffect="non-scaling-stroke"
              />
              {/* gilded rule following the bottom fold */}
              <path
                d="M7 100L46.9 57.2Q50 54 53.1 57.2L93 100"
                fill="none"
                stroke="var(--c-gold)"
                strokeOpacity="0.55"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <div className="absolute inset-0 grain opacity-80" />
            {isIslamic ? (
              <>
                <EightStar className="env-corner-star bottom-[5%] left-[3.5%]" />
                <EightStar className="env-corner-star bottom-[5%] right-[3.5%]" />
              </>
            ) : (
              <>
                <BotanicalSpray tone="gold" grow={false} seed={3} className="absolute bottom-[2%] left-[1.5%] w-[19%] opacity-80" />
                <BotanicalSpray tone="gold" grow={false} seed={8} className="absolute bottom-[2%] right-[1.5%] w-[19%] -scale-x-100 opacity-80" />
              </>
            )}
            <p className="env-address">
              <span className="env-address-to">For</span>
              <span className="env-address-name">{guest}</span>
            </p>
          </div>

          <div className="env-layer env-flap-shadow" data-env-part aria-hidden="true" />

          {/* top flap: paper outside, patterned liner inside */}
          <div ref={flap} className="env-layer env-flap" data-env-part aria-hidden="true">
            <div className="env-flap-face env-flap-front">
              <svg className="env-flap-edge" viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d="M0 0L50 100L100 0" fill="none" stroke="var(--c-gold)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
              </svg>
              <div className="env-shade" />
            </div>
            <div className="env-flap-face env-flap-back">
              <svg className="env-flap-edge" viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d="M0 0L50 100L100 0" fill="none" stroke="var(--c-gold)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
              </svg>
              <div className="env-shade" />
            </div>
          </div>

          {/* wax seal — also a button */}
          <button
            type="button"
            className="env-seal"
            onClick={open}
            aria-label="Break the seal and open the invitation"
            tabIndex={-1}
            data-env-part
          >
            {idle && !reduce && <span className="env-seal-pulse" />}
            {!isIslamic && (
              <>
                <BotanicalSpray tone="sage" grow={false} blossoms={false} seed={17} className="env-seal-sprig" />
                <BotanicalSpray tone="sage" grow={false} blossoms={false} seed={29} className="env-seal-sprig right" />
              </>
            )}
            <div ref={sealGroup} className="env-seal-halves">
              <div ref={sealL} className="env-seal-half env-seal-left">
                <WaxSeal initials={couple.initials} />
              </div>
              <div ref={sealR} className="env-seal-half env-seal-right">
                <WaxSeal initials={couple.initials} />
              </div>
            </div>
            {idle && <span className="env-seal-shine" />}
          </button>

          <div ref={sheen} className="env-layer env-sheen" aria-hidden="true" />
        </div>
      </div>

      <footer className="flex flex-col items-center gap-4 text-center">
        <p data-env-ui id="env-desc" className="serif-italic env-hide-short text-[clamp(1.2rem,4.2vw,1.6rem)] text-champagne">
          {invitation.envelopeLine}
        </p>
        <button ref={openBtn} type="button" data-env-ui onClick={open} className="env-open-btn">
          <span aria-hidden="true" className="inline-block h-px w-6 bg-current opacity-60" />
          Open Invitation
          <span aria-hidden="true" className="inline-block h-px w-6 bg-current opacity-60" />
        </button>
        <p data-env-ui className="eyebrow env-hide-short text-[0.625rem] text-ivory/55" aria-hidden="true">
          or tap the seal
        </p>
      </footer>
    </div>
  )
}
