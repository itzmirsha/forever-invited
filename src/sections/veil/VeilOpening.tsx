import { gsap } from 'gsap'
import { useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { wedding } from '../../config'
import { useInvitation } from '../../context/InvitationContext'
import { dateParts } from '../../lib/date'
import { Blessing } from '../../components/decor/IslamicDecor'
import { LaceArch, SatinBow } from '../../components/decor/LaceDecor'
import { PetalField } from '../../components/decor/PetalField'
import { FloralSpray } from '../../components/decor/Florals'
import './lace.css'
import './veil.css'

type Phase = 'idle' | 'opening' | 'done'

const { couple, invitation, timezone, meta } = wedding
const d = dateParts(wedding.date, timezone, meta.locale)

/**
 * The "Ivory Veil" opening (≈3.4s, skippable):
 *
 *   an embroidered lace arch rests behind two sheer curtains, held closed by a satin
 *   ribbon tied in a bow → the guest taps the bow → the loops slip free and the tails
 *   fall → the ribbon slides away → the curtains gather back to the sides → the lace
 *   arch rises, the light opens up, and the page appears.
 */
export function VeilOpening() {
  const { markOpened, returning, guestName, music } = useInvitation()
  const reduce = useReducedMotion()
  const [phase, setPhase] = useState<Phase>('idle')

  const root = useRef<HTMLDivElement>(null)
  const bowBtn = useRef<HTMLButtonElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)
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
    // focus the dialog itself (not the bow) so no focus ring shows until the keyboard is used
    root.current?.focus({ preventScroll: true })
    return () => {
      tl.current?.kill()
    }
  }, [])

  const open = () => {
    if (phase !== 'idle') return
    setPhase('opening')
    if (music.enabled && wedding.music.startOnOpen) music.play()
    const q = gsap.utils.selector(root)

    if (reduce) {
      tl.current = gsap
        .timeline({ onComplete: finish })
        .call(reveal, [], 0)
        .to(root.current, { opacity: 0, duration: 0.6, ease: 'power1.out' }, 0)
      return
    }

    root.current?.classList.add('is-opening')
    const vw = window.innerWidth
    const vh = window.innerHeight

    tl.current = gsap
      .timeline({ defaults: { ease: 'power3.inOut' }, onComplete: finish })
      // 0 · the interface steps aside
      .to(q('[data-veil-ui]'), { opacity: 0, y: 8, duration: 0.4, ease: 'power2.out', stagger: 0.03 }, 0)
      // 0.05 · a gentle pull on the knot
      .to(q('.veil-bow'), { scale: 0.94, duration: 0.18, ease: 'power2.out' }, 0.05)
      .to(q('.veil-bow'), { scale: 1, duration: 0.35, ease: 'back.out(3)' }, 0.23)
      // 0.25 · the loops slip through the knot
      .to(q('.bow-loop-l'), { x: 70, scaleX: 0.15, scaleY: 0.6, rotation: 18, opacity: 0, transformOrigin: '100% 50%', duration: 0.65, ease: 'power2.in' }, 0.25)
      .to(q('.bow-loop-r'), { x: -70, scaleX: -0.15, scaleY: 0.6, rotation: -18, opacity: 0, transformOrigin: '0% 50%', duration: 0.65, ease: 'power2.in' }, 0.25)
      .to(q('.bow-knot'), { scale: 0.4, opacity: 0, transformOrigin: '50% 50%', duration: 0.45, ease: 'power2.in' }, 0.55)
      // 0.45 · the tails fall away with a little flutter
      .to(q('.bow-tail-l'), { y: vh * 0.7, x: -40, rotation: -35, opacity: 0, transformOrigin: '0% 0%', duration: 1.1, ease: 'power2.in' }, 0.45)
      .to(q('.bow-tail-r'), { y: vh * 0.75, x: 40, rotation: 30, opacity: 0, transformOrigin: '100% 0%', duration: 1.15, ease: 'power2.in' }, 0.5)
      // 0.6 · the ribbon slides away to either side
      .to(q('.veil-ribbon-l'), { x: -vw * 0.65, duration: 0.95, ease: 'power3.in' }, 0.6)
      .to(q('.veil-ribbon-r'), { x: vw * 0.65, duration: 0.95, ease: 'power3.in' }, 0.6)
      .to(q('.veil-ribbon'), { opacity: 0, duration: 0.3 }, 1.25)
      // 1.0 · the curtains gather back to the sides, swaying as they go
      .to(q('.veil-curtain-l'), { xPercent: -88, scaleX: 0.45, skewY: 1.5, duration: 1.5, ease: 'power3.inOut' }, 1.0)
      .to(q('.veil-curtain-r'), { xPercent: 88, scaleX: 0.45, skewY: -1.5, duration: 1.5, ease: 'power3.inOut' }, 1.0)
      .to(q('.veil-curtain'), { opacity: 0, duration: 0.6, ease: 'power1.in' }, 2.0)
      // 1.3 · what was behind the veil comes into focus
      .to(q('.veil-content'), { filter: 'blur(0px)', opacity: 1, scale: 1.02, duration: 1.2, ease: 'power2.out' }, 1.3)
      .to(q('.veil-light'), { opacity: 0.8, scale: 1.25, duration: 1.4, ease: 'power2.out' }, 1.2)
      .to(q('.veil-light'), { opacity: 0, duration: 0.8, ease: 'power1.inOut' }, 2.4)
      // 2.3 · the card's words lift away; the arch stays — the page beneath has the very same one
      .to(q('.veil-content'), { opacity: 0, y: -12, duration: 0.6, ease: 'power2.in' }, 2.35)
      .call(reveal, [], 2.75)
      .to(root.current, { opacity: 0, duration: 0.6, ease: 'power1.out' }, 2.8)

    if (import.meta.env.DEV) (window as unknown as { __veilTl?: gsap.core.Timeline }).__veilTl = tl.current
  }

  const skip = () => {
    tl.current?.kill()
    setPhase('opening')
    reveal()
    gsap.to(root.current, { opacity: 0, duration: reduce ? 0.2 : 0.5, ease: 'power1.out', onComplete: finish })
  }

  if (phase === 'done') return null

  const guest = guestName ?? invitation.defaultGuest
  const idle = phase === 'idle'

  return (
    <div
      ref={root}
      className={`veil-overlay lace-stage ${idle && !reduce ? 'is-idle' : ''}`}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="veil-title"
      aria-describedby="veil-desc"
    >
      <h1 id="veil-title" className="sr-only">
        An invitation for {guest} from {couple.partnerOne.firstName} and {couple.partnerTwo.firstName}
      </h1>

      <div className="veil-fabric satin-ground" aria-hidden="true" />
      <div className="veil-light" aria-hidden="true" />

      {/* the lace arch and the card it frames */}
      <div className="veil-arch lace-arch-slot" aria-hidden="true">
        <LaceArch className="lace-arch-tall" w={400} h={1000} seed={7} />
        <LaceArch className="lace-arch-wide" w={400} h={760} seed={7} />
        <div className="veil-content">
          {invitation.blessing && <Blessing {...invitation.blessing} className="veil-blessing" />}
          <p className="veil-eyebrow">{invitation.eyebrow}</p>
          <p className="veil-names">
            <span>{couple.partnerOne.firstName}</span>
            <span className="veil-amp">&amp;</span>
            <span>{couple.partnerTwo.firstName}</span>
          </p>
          <p className="veil-date">
            {d.day} · {d.month} · {d.year}
          </p>
        </div>
      </div>

      <PetalField density={7} colors={['#ffffff', '#f6eee4', '#efe2d6']} className="opacity-70" />
      <div className="veil-flowers" data-veil-ui aria-hidden="true">
        <FloralSpray play delay={0.4} seed={3} className="veil-flowers-l" />
        <FloralSpray play delay={0.6} seed={19} flip className="veil-flowers-r" />
      </div>

      {/* sheer curtains */}
      <div className="veil-curtain veil-curtain-l" aria-hidden="true">
        <span className="veil-hem" />
      </div>
      <div className="veil-curtain veil-curtain-r" aria-hidden="true">
        <span className="veil-hem" />
      </div>

      {/* satin ribbon, tied in a bow — the bow is the button */}
      <div className="veil-ribbon" aria-hidden="true">
        <span className="veil-ribbon-l" />
        <span className="veil-ribbon-r" />
      </div>
      <button ref={bowBtn} type="button" className="veil-bow" onClick={open} aria-label="Untie the ribbon and open the invitation">
        {idle && !reduce && <span className="veil-bow-pulse" />}
        <SatinBow className="h-full w-full overflow-visible" />
      </button>

      <button type="button" onClick={skip} data-veil-ui className="veil-skip eyebrow">
        {returning ? 'Welcome back · Skip' : 'Skip intro'}
      </button>

      <footer className="veil-footer">
        <p data-veil-ui className="veil-for">
          <span className="eyebrow">For</span>
          <span className="veil-guest">{guest}</span>
        </p>
        <p data-veil-ui id="veil-desc" className="eyebrow veil-hint">
          {invitation.envelopeLine}
        </p>
      </footer>
    </div>
  )
}
