import { Check, Link2, Share2 } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { wedding } from '../config'
import { EASE, VIEWPORT } from '../lib/motion'
import { isIslamic, isLace } from '../lib/motif'
import { LaceArch, LaceBorder } from '../components/decor/LaceDecor'
import { shareInvitation, whatsappShareUrl, type ShareResult } from '../lib/share'
import { BotanicalSpray, Monogram, Ornament } from '../components/decor/Botanical'
import { Rosette } from '../components/decor/IslamicDecor'
import { FloralSpray } from '../components/decor/Florals'
import { Reveal } from '../components/motion/Reveal'
import { SplitText } from '../components/motion/SplitText'

const { thankYou, couple, share } = wedding
const title = `${couple.partnerOne.firstName} & ${couple.partnerTwo.firstName}`

/** The closing page: thanks, a blessing, and ways to pass the invitation on. */
export function Finale() {
  const [shared, setShared] = useState<ShareResult | null>(null)

  async function onShare() {
    const r = await shareInvitation(title, share.message)
    setShared(r)
    if (r === 'copied') window.setTimeout(() => setShared(null), 3000)
  }

  return (
    <section id="thank-you" aria-labelledby="thanks-title" className="grain relative overflow-hidden bg-paper py-32 text-center md:py-48">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {isLace ? (
          <>
            <LaceArch className="absolute left-1/2 top-10 w-[max(122vw,34rem)] -translate-x-1/2 opacity-60 md:top-16 md:w-[42rem]" w={400} h={760} seed={7} />
            <LaceBorder className="absolute inset-x-0 bottom-0 h-10 w-full opacity-70 md:h-12" w={900} seed={31} flip />
          </>
        ) : isIslamic ? (
          <div className="absolute left-1/2 top-1/2 w-[min(140vw,56rem)] -translate-x-1/2 -translate-y-1/2 text-gold/[0.16]">
            <Rosette />
          </div>
        ) : (
          <>
            <BotanicalSpray seed={52} tone="sage" className="absolute -left-10 bottom-0 w-[min(50vw,22rem)] opacity-70" />
            <BotanicalSpray seed={58} tone="blush" className="absolute -right-10 bottom-0 w-[min(50vw,22rem)] -scale-x-100 opacity-70" />
          </>
        )}
      </div>

      {(isIslamic || isLace) && (
        <>
          <FloralSpray seed={7} className="pointer-events-none absolute -bottom-4 -left-6 w-[min(46vw,20rem)]" />
          <FloralSpray seed={13} flip className="pointer-events-none absolute -bottom-4 -right-6 w-[min(46vw,20rem)]" />
        </>
      )}
      <div className="container-luxe relative">
        <Reveal>
          <Monogram initials={couple.initials} className="mx-auto w-20 text-gold-deep md:w-24" />
        </Reveal>
        <h2 id="thanks-title" className="display mt-10 text-[clamp(3.5rem,12vw,8rem)] text-ink">
          <SplitText text={thankYou.title} by="word" />
        </h2>
        <Reveal delay={0.3}>
          <p className="lede mx-auto mt-8 max-w-xl text-ink-soft">{thankYou.message}</p>
        </Reveal>
        {thankYou.blessing && (
          <Reveal delay={0.4}>
            <p className="serif-italic mt-8 text-2xl text-gold-deep md:text-3xl">{thankYou.blessing}</p>
          </Reveal>
        )}
        <Ornament className="mx-auto mt-12" />
        <motion.p
          className="script mt-8 text-[clamp(3rem,10vw,5rem)] leading-none text-gold"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 1.6, delay: 0.3, ease: EASE }}
        >
          {thankYou.signOff}
        </motion.p>

        <Reveal delay={0.4} className="mt-16 flex flex-col items-center gap-5">
          <p className="eyebrow text-gold-deep">Share the invitation</p>
          <div className="flex flex-wrap justify-center gap-4">
            <a className="btn-luxe btn-solid" href={whatsappShareUrl(share.message)} target="_blank" rel="noopener noreferrer">
              WhatsApp<span className="sr-only"> (opens WhatsApp)</span>
            </a>
            <button type="button" className="btn-luxe" onClick={onShare}>
              {shared === 'copied' ? <Check className="size-4" aria-hidden="true" /> : 'share' in navigator ? <Share2 className="size-4" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
              {shared === 'copied' ? 'Link copied' : 'share' in navigator ? 'Share' : 'Copy link'}
            </button>
          </div>
          <p role="status" className="text-sm text-ink-soft">
            {shared === 'failed' ? 'Could not copy the link — please copy it from the address bar.' : ''}
          </p>
        </Reveal>

      </div>
    </section>
  )
}
