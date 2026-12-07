import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { wedding } from '../config'
import type { ImageAsset } from '../config/types'
import { useFocusTrap } from '../hooks/useFocusTrap'
import { useScrollLock } from '../hooks/useScrollLock'
import { EASE } from '../lib/motion'
import { ImageReveal } from '../components/motion/ImageReveal'
import { SectionHeading } from '../components/ui/SectionHeading'

/** Editorial rhythm: wide, tall, square… repeating, so any number of photos composes well. */
const SPANS = [
  'md:col-span-7 aspect-[4/3]',
  'md:col-span-5 aspect-[4/5] md:mt-24',
  'md:col-span-4 aspect-[3/4]',
  'md:col-span-4 aspect-square md:mt-16',
  'md:col-span-4 aspect-[3/4]',
  'md:col-span-6 md:col-start-4 aspect-[16/10]',
]

function Lightbox({ images, index, onClose, onIndex }: { images: ImageAsset[]; index: number; onClose: () => void; onIndex: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [dir, setDir] = useState(0)
  const touch = useRef<{ x: number; y: number } | null>(null)
  useScrollLock(true)
  useFocusTrap(ref, true, onClose)

  const go = useCallback(
    (step: number) => {
      setDir(step)
      onIndex((index + step + images.length) % images.length)
    },
    [index, images.length, onIndex],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go])

  const img = images[index]
  const many = images.length > 1

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${images.length}`}
      className="fixed inset-0 z-[80] flex flex-col bg-night/95 text-ivory backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
      onTouchEnd={(e) => {
        const start = touch.current
        touch.current = null
        if (!start || !many) return
        const dx = e.changedTouches[0].clientX - start.x
        const dy = e.changedTouches[0].clientY - start.y
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1)
        else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) onClose()
      }}
    >
      <div className="flex items-center justify-between px-5 py-4 md:px-8">
        <p className="eyebrow text-champagne" aria-live="polite">
          {index + 1} / {images.length}
        </p>
        <button type="button" onClick={onClose} className="grid size-11 place-items-center rounded-full border border-ivory/25 transition-colors hover:bg-ivory/10" aria-label="Close photo">
          <X className="size-5" strokeWidth={1.25} />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 md:px-20">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.figure
            key={img.src}
            className="flex max-h-full flex-col items-center"
            custom={dir}
            initial={{ opacity: 0, x: dir * 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -60 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <img
              src={img.src}
              srcSet={img.srcSet}
              sizes="100vw"
              alt={img.alt}
              width={img.width}
              height={img.height}
              className="max-h-[calc(100svh-10rem)] w-auto max-w-full object-contain"
              draggable={false}
            />
            {img.caption && <figcaption className="serif-italic mt-4 text-center text-lg text-ivory/80">{img.caption}</figcaption>}
          </motion.figure>
        </AnimatePresence>

        {many && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-2 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-ivory/25 hover:bg-ivory/10 md:grid">
              <ChevronLeft className="size-5" strokeWidth={1.25} />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-2 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-ivory/25 hover:bg-ivory/10 md:grid">
              <ChevronRight className="size-5" strokeWidth={1.25} />
            </button>
          </>
        )}
      </div>
      {many && <p className="eyebrow pb-5 text-center text-ivory/50 md:hidden">Swipe to browse · swipe down to close</p>}
    </motion.div>
  )
}

/** Editorial gallery — rendered only when the config has photographs. */
export function Gallery() {
  const gallery = wedding.gallery
  const [open, setOpen] = useState<number | null>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  if (!gallery?.images.length) return null
  const { images } = gallery

  const close = () => {
    setOpen(null)
    requestAnimationFrame(() => opener.current?.focus())
  }

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="py-28 md:py-44">
      <div className="container-luxe">
        <SectionHeading id="gallery-title" eyebrow="Moments" title={gallery.title} intro={gallery.intro} align="center" />
        <ul className="mt-16 grid grid-cols-1 gap-6 md:mt-24 md:grid-cols-12 md:gap-8">
          {images.map((img, i) => (
            <li key={img.src} className={SPANS[i % SPANS.length].replace(/aspect-\S+/, '')}>
              <button
                type="button"
                className="group block w-full text-left"
                onClick={(e) => {
                  opener.current = e.currentTarget
                  setOpen(i)
                }}
                aria-label={`Open photo: ${img.alt}`}
              >
                <ImageReveal
                  image={img}
                  className={SPANS[i % SPANS.length].match(/aspect-\S+/)?.[0] ?? 'aspect-[4/5]'}
                  imgClassName="transition-transform duration-[1.6s] ease-[var(--ease-luxe)] group-hover:scale-[1.04]"
                  from={i % 2 ? 'top' : 'bottom'}
                  sizes="(min-width: 768px) 50vw, 100vw"
                />
                {img.caption && <span className="serif-italic mt-3 block text-ink-soft">{img.caption}</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <AnimatePresence>{open !== null && <Lightbox images={images} index={open} onIndex={setOpen} onClose={close} />}</AnimatePresence>
    </section>
  )
}
