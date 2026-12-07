import { Car, Hotel, Info, MapPin, Navigation, Phone, Plane, Sun, TrainFront, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { wedding } from '../config'
import type { TravelIcon } from '../config/types'
import { directionsUrl, mapEmbedUrl } from '../lib/maps'
import { isIslamic } from '../lib/motif'
import { ArchFrame } from '../components/decor/Botanical'
import { EightStar } from '../components/decor/IslamicDecor'
import { Reveal } from '../components/motion/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'

const ICONS: Record<TravelIcon, LucideIcon> = { plane: Plane, train: TrainFront, car: Car, hotel: Hotel, info: Info, sun: Sun }
const { venue } = wedding

/** The map loads only when asked for on small screens — saves data on mobile networks. */
function MapFrame() {
  const [load, setLoad] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches)
  return (
    <div className="relative aspect-[3/4] w-full md:aspect-[4/5]">
      <div className="absolute inset-[12px] overflow-hidden bg-paper" style={{ clipPath: 'url(#clip-arch)', WebkitClipPath: 'url(#clip-arch)' }}>
        {load ? (
          <iframe
            title={`Map showing ${venue.name}, ${venue.city}`}
            src={mapEmbedUrl(venue)}
            className="h-full w-full border-0 grayscale-[35%] sepia-[15%]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => setLoad(true)} className="group grid h-full w-full place-items-center p-8 text-center">
            <span className="flex flex-col items-center gap-4">
              <span className="grid size-16 place-items-center rounded-full border border-gold text-gold-deep transition-colors group-hover:bg-gold/10">
                <MapPin className="size-6" strokeWidth={1.25} aria-hidden="true" />
              </span>
              <span className="eyebrow text-gold-deep">Show the map</span>
              <span className="serif-italic text-lg text-ink-soft">{venue.name}</span>
            </span>
          </button>
        )}
      </div>
      <ArchFrame className="pointer-events-none absolute inset-0 h-full w-full" />
    </div>
  )
}

export function Venue() {
  return (
    <section id="venue" aria-labelledby="venue-title" className="grain relative overflow-hidden bg-paper py-28 md:py-44">
      <div className="container-luxe">
        <div className="grid items-center gap-16 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-6">
            <SectionHeading id="venue-title" eyebrow="The venue" title={venue.name} />
            <Reveal delay={0.2}>
              <address className="serif-italic mt-8 text-2xl not-italic text-ink-soft md:text-3xl">
                <span className="italic">
                  {venue.address}
                  {venue.address !== venue.city && `, ${venue.city}`}
                </span>
              </address>
            </Reveal>
            {venue.description && (
              <Reveal delay={0.3}>
                <p className="body-copy mt-6 max-w-md">{venue.description}</p>
              </Reveal>
            )}
            <Reveal delay={0.4} className="mt-10 flex flex-wrap gap-4">
              <a className="btn-luxe btn-solid" href={directionsUrl(venue)} target="_blank" rel="noopener noreferrer">
                <Navigation className="size-4" strokeWidth={1.5} aria-hidden="true" />
                Get directions<span className="sr-only"> (opens Google Maps)</span>
              </a>
            </Reveal>
          </div>
          <Reveal y={40} className="mx-auto w-[min(84vw,26rem)] md:col-span-5 md:col-start-8 md:w-full">
            <MapFrame />
          </Reveal>
        </div>

        {venue.travel.length > 0 && (
          <div className="mt-24 md:mt-32">
            <p className="eyebrow text-center text-gold-deep">Getting there</p>
            <ul className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {venue.travel.map((t, i) => {
                const Icon = ICONS[t.icon]
                return (
                  <Reveal as="li" key={t.title} delay={i * 0.08} className="border-t border-gold/40 pt-6">
                    <Icon className="size-5 text-gold-deep" strokeWidth={1.25} aria-hidden="true" />
                    <h3 className="font-display mt-4 text-2xl text-ink">{t.title}</h3>
                    <p className="body-copy mt-2">{t.text}</p>
                  </Reveal>
                )
              })}
            </ul>
          </div>
        )}

        {venue.stays.length > 0 && (
          <div className="mt-24 md:mt-32">
            <p className="eyebrow text-center text-gold-deep">Where to stay</p>
            <ul className="mt-10 grid gap-10 md:grid-cols-3">
              {venue.stays.map((s, i) => (
                <Reveal as="li" key={s.name} delay={i * 0.08} className="relative border border-gold/40 p-7">
                  {isIslamic && <EightStar className="absolute -top-3 left-6 size-6 bg-paper text-gold" />}
                  <h3 className="font-display text-2xl text-ink">{s.name}</h3>
                  <p className="body-copy mt-2">{s.text}</p>
                  <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                    {s.url && (
                      <a className="link-luxe" href={s.url} target="_blank" rel="noopener noreferrer">
                        Website<span className="sr-only"> for {s.name}</span>
                      </a>
                    )}
                    {s.phone && (
                      <a className="link-luxe inline-flex items-center gap-2" href={`tel:${s.phone.replace(/[^\d+]/g, '')}`}>
                        <Phone className="size-3.5" aria-hidden="true" />
                        {s.phone}
                      </a>
                    )}
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
