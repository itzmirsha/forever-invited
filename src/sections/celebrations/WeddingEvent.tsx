import { ArchFrame } from '../../components/decor/Botanical'
import { FloralSpray } from '../../components/decor/Florals'
import { GeometricField } from '../../components/decor/IslamicDecor'
import { PetalField } from '../../components/decor/PetalField'
import { Reveal } from '../../components/motion/Reveal'
import { isIslamic } from '../../lib/motif'
import { EventActions, EventKicker, EventMeta, EventTitle, type EventProps } from './EventParts'

/* ═══════════════ Wedding · a garden window: a bouquet grows inside an arch while petals fall ═══════════════ */

export function WeddingEvent({ event, index }: EventProps) {
  return (
    <article
      id={`event-${event.id}`}
      aria-labelledby={`title-${event.id}`}
      className="on-dark grain-light relative overflow-hidden bg-sage-deep py-28 text-ivory md:py-44"
    >
      {isIslamic && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 text-champagne/[0.06]">
          <GeometricField size={96} />
        </div>
      )}
      <FloralSpray variant="corner" seed={17} className="pointer-events-none absolute -bottom-6 -right-8 w-[min(52vw,20rem)] opacity-90" flip />

      <div className="container-luxe relative grid items-center gap-16 md:grid-cols-12 md:gap-10">
        {/* the garden window */}
        <Reveal y={40} className="relative mx-auto w-[min(78vw,24rem)] md:col-span-5 md:w-full md:max-w-md">
          <div className="relative aspect-[3/4.4]">
            <div className="absolute inset-[14px] overflow-hidden" style={{ clipPath: 'url(#clip-arch)', WebkitClipPath: 'url(#clip-arch)' }}>
              {event.image ? (
                <img
                  src={event.image.src}
                  srcSet={event.image.srcSet}
                  alt={event.image.alt}
                  width={event.image.width}
                  height={event.image.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="relative h-full w-full bg-[radial-gradient(ellipse_80%_60%_at_50%_70%,color-mix(in_oklab,var(--c-champagne)_45%,var(--c-sage-deep))_0%,var(--c-sage-deep)_60%,var(--c-night)_100%)]">
                  <PetalField density={14} />
                  <FloralSpray variant="bouquet" seed={5} className="absolute inset-x-[4%] bottom-0 w-[92%]" />
                </div>
              )}
            </div>
            <ArchFrame className="absolute inset-0 h-full w-full" tone="champagne" />
          </div>
        </Reveal>

        <div className="md:col-span-6 md:col-start-7">
          <EventKicker index={index} event={event} dark />
          <div id={`title-${event.id}`}>
            <EventTitle event={event} className="mt-6 text-[clamp(4.25rem,14vw,9rem)] text-champagne" />
          </div>
          {event.subtitle && (
            <Reveal delay={0.2}>
              <p className="script mt-1 text-[clamp(2.25rem,8vw,3.5rem)] leading-tight text-ivory/90">{event.subtitle}</p>
            </Reveal>
          )}
          <Reveal delay={0.3}>
            <p className="mt-6 max-w-lg text-[0.975rem] leading-[1.85] text-ivory/80">{event.description}</p>
          </Reveal>

          <Reveal delay={0.4} className="relative mt-14 border border-champagne/50 p-7 outline outline-1 -outline-offset-[7px] outline-champagne/25 md:p-10">
            <FloralSpray variant="garland" seed={8} className="pointer-events-none absolute -top-10 left-1/2 w-56 -translate-x-1/2 md:w-64" sway={false} />
            <EventMeta event={event} dark className="pt-4" />
          </Reveal>
          <Reveal delay={0.5}>
            <EventActions event={event} dark className="mt-10" />
          </Reveal>
        </div>
      </div>
    </article>
  )
}
