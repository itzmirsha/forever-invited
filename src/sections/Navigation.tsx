import { Menu, Music2, Pause, X } from 'lucide-react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { useRef, useState } from 'react'
import { wedding } from '../config'
import { useInvitation } from '../context/InvitationContext'
import { useFocusTrap } from '../hooks/useFocusTrap'
import { useScrollLock } from '../hooks/useScrollLock'
import { EASE } from '../lib/motion'
import { Monogram } from '../components/decor/Botanical'

/** Menu entries, only for chapters this invitation actually has. */
const LINKS = [
  { id: 'invitation', label: 'Invitation', show: !!wedding.invitation.letter },
  { id: 'save-the-date', label: 'Save the date', show: true },
  { id: 'story', label: 'Our story', show: !!wedding.story },
  { id: 'celebrations', label: wedding.events.length === 1 ? wedding.events[0].name : 'Celebrations', show: wedding.events.length > 0 },
  { id: 'gallery', label: 'Gallery', show: !!wedding.gallery?.images.length },
  { id: 'venue', label: 'Venue', show: true },
  { id: 'rsvp', label: 'RSVP', show: wedding.rsvp.enabled },
  { id: 'thank-you', label: 'Thank you', show: true },
].filter((l) => l.show)

function MusicToggle() {
  const { music } = useInvitation()
  if (!music.enabled) return null
  return (
    <button
      type="button"
      onClick={music.toggle}
      aria-pressed={music.playing}
      aria-label={music.playing ? 'Pause music' : 'Play music'}
      className="grid size-11 place-items-center rounded-full border border-current/30 bg-ivory/70 backdrop-blur transition-colors hover:bg-ivory"
    >
      {music.playing ? <Pause className="size-4" strokeWidth={1.5} /> : <Music2 className="size-4" strokeWidth={1.5} />}
    </button>
  )
}

export function Navigation() {
  const { opened } = useInvitation()
  const [open, setOpen] = useState(false)
  const [visible, setVisible] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const { scrollY } = useScroll()
  useScrollLock(open)
  useFocusTrap(panel, open, () => setOpen(false))

  useMotionValueEvent(scrollY, 'change', (y) => setVisible(y > window.innerHeight * 0.6))

  if (!opened) return null

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)]"
        initial={false}
        animate={{ y: visible || open ? 0 : '-110%', opacity: visible || open ? 1 : 0 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <div className="container-luxe flex items-center justify-between py-3 text-ink">
          <a href="#main" className="rounded-full bg-ivory/70 p-2 backdrop-blur" aria-label={`${wedding.couple.partnerOne.firstName} & ${wedding.couple.partnerTwo.firstName} — back to top`}>
            <Monogram initials={wedding.couple.initials} className="w-8 text-gold-deep" />
          </a>
          <div className="flex items-center gap-3">
            <MusicToggle />
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="site-menu"
              className="flex h-11 items-center gap-2 rounded-full border border-current/30 bg-ivory/70 px-5 backdrop-blur transition-colors hover:bg-ivory"
            >
              <Menu className="size-4" strokeWidth={1.5} aria-hidden="true" />
              <span className="eyebrow">Menu</span>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panel}
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="on-dark fixed inset-0 z-[70] flex flex-col bg-night text-ivory"
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <div className="container-luxe flex justify-end pt-[calc(env(safe-area-inset-top)+0.75rem)]">
              <button type="button" onClick={() => setOpen(false)} className="grid size-11 place-items-center rounded-full border border-ivory/30" aria-label="Close menu">
                <X className="size-5" strokeWidth={1.25} />
              </button>
            </div>
            <nav aria-label="Sections" className="container-luxe flex flex-1 items-center">
              <ol className="w-full">
                {LINKS.map((l, i) => (
                  <motion.li
                    key={l.id}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.25 + i * 0.05, ease: EASE }}
                    className="border-b border-ivory/10"
                  >
                    <a
                      href={`#${l.id}`}
                      onClick={() => setOpen(false)}
                      className="group flex items-baseline gap-5 py-3 font-display text-[clamp(2.25rem,8vw,4.5rem)] leading-tight transition-colors hover:text-champagne"
                    >
                      <span className="w-8 text-sm italic text-champagne/70">{String(i + 1).padStart(2, '0')}</span>
                      <span className="transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:translate-x-2">{l.label}</span>
                    </a>
                  </motion.li>
                ))}
              </ol>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
