import { MotionConfig } from 'motion/react'
import { useState } from 'react'
import { InvitationProvider, useInvitation } from './context/InvitationContext'
import { usePauseOffscreen } from './hooks/useOnScreen'
import { EASE } from './lib/motion'
import { SvgDefs } from './components/decor/Botanical'
import { LaceDefs } from './components/decor/LaceDecor'
import { wedding } from './config'
import { isLace } from './lib/motif'
import { Envelope } from './sections/envelope/Envelope'
import { VeilOpening } from './sections/veil/VeilOpening'
import { Hero as HeroClassic } from './sections/Hero'
import { HeroLace } from './sections/HeroLace'
import { Letter } from './sections/Letter'
import { SaveTheDate } from './sections/SaveTheDate'
import { Story } from './sections/Story'
import { Celebrations } from './sections/celebrations/Celebrations'
import { Countdown } from './sections/Countdown'
import { Gallery } from './sections/Gallery'
import { Venue } from './sections/Venue'
import { Rsvp } from './sections/Rsvp'
import { Finale } from './sections/Finale'
import { Footer } from './sections/Footer'
import { Navigation } from './sections/Navigation'

const Hero = isLace ? HeroLace : HeroClassic
const Opening = wedding.theme.opening === 'veil' ? VeilOpening : Envelope

function Experience() {
  const { opened, startedOpen } = useInvitation()
  const [withEnvelope] = useState(() => !startedOpen)
  usePauseOffscreen()

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:bg-ivory focus:px-4 focus:py-3 focus:text-ink">
        Skip to content
      </a>
      {withEnvelope && <Opening />}
      <Navigation />
      <main id="main" inert={!opened}>
        <Hero />
        <Letter />
        <SaveTheDate />
        <Story />
        <Celebrations />
        <Countdown />
        <Gallery />
        <Venue />
        <Rsvp />
        <Finale />
      </main>
      <div inert={!opened}>
        <Footer />
      </div>
    </>
  )
}

export function App() {
  return (
    <MotionConfig reducedMotion="user" transition={{ ease: EASE }}>
      <InvitationProvider>
        <SvgDefs />
        {isLace && <LaceDefs />}
        <Experience />
      </InvitationProvider>
    </MotionConfig>
  )
}
