import type { WeddingConfig } from '../config/types'
import { privateDetails, type Env } from './private'

/**
 * "Emerald" design — Islamic motif: wax-sealed envelope, emerald & gold, stars, lanterns.
 *
 * Names, date, venue and the RSVP number are private: they come from `.env`
 * (git-ignored, see `.env.example`). Only the design and generic wording live here.
 * ⚠ TO CONFIRM: parents' names for the formal wording, and whether music should play.
 */
export function emerald(env: Env): WeddingConfig {
  const p = privateDetails(env)
  return {
    id: 'emerald',

    couple: {
      partnerOne: { firstName: p.one, fullName: p.one },
      partnerTwo: { firstName: p.two, fullName: p.two },
      initials: p.initials,
    },

    // The countdown counts to this moment.
    date: p.start,
    timezone: 'Asia/Kolkata',
    locationLabel: p.city,

    invitation: {
      eyebrow: 'With the blessings of Almighty Allah',
      message: 'joyfully invite you and your family to share in our happiness as we begin our life together, Insha Allah.',
      envelopeLine: 'You are cordially invited',
      defaultGuest: 'Our dear guest',
      blessing: {
        text: 'بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
        lang: 'ar',
        dir: 'rtl',
        translation: 'In the name of Allah, the Most Gracious, the Most Merciful',
      },
      verse: {
        text: 'And of His signs is that He created for you from yourselves mates, that you may find tranquillity in them; and He placed between you affection and mercy.',
        source: 'Qur’an · Ar-Rum 30:21',
      },
      letter: {
        from: 'With the blessings of the Almighty and the duas of our beloved elders,',
        before: 'we solicit your gracious presence with family and friends on the auspicious occasion of the wedding of',
        after: `at ${p.venueName}, ${p.city}.`,
        closing: 'Your presence and duas will make our day complete.',
      },
    },

    events: [
      {
        id: 'wedding',
        style: 'wedding',
        name: 'Wedding',
        subtitle: 'Ceremony & lunch',
        start: p.start,
        end: p.end,
        venueName: p.venueName,
        address: p.city,
        description:
          'We will be married in the presence of our families, elders and friends, followed by lunch together. Please join us and bless this new beginning with your presence and duas.',
      },
    ],

    venue: {
      name: p.venueName,
      address: p.city,
      city: p.city,
      mapQuery: `${p.venueName}, ${p.city}`,
      // Only used for search-engine metadata; the map uses mapQuery.
      coordinates: { lat: p.lat, lng: p.lng },
      description: 'The ceremony and lunch are both held at the auditorium.',
      travel: [],
      stays: [],
    },

    rsvp: {
      // Replies go to the family on WhatsApp (VITE_RSVP_WHATSAPP in .env).
      enabled: true,
      maxGuests: 8,
      provider: { type: 'none' },
      contact: { label: 'the family', phone: p.phone },
    },

    music: { enabled: false, startOnOpen: false },

    share: {
      message: `Save the date! ${p.names} — Wedding on ${p.dateLabel} at ${p.venueName}, ${p.city}. Your invitation:`,
    },

    thankYou: {
      title: 'With love & duas',
      message: 'Your presence and prayers are the greatest gift we could receive. We look forward to celebrating this blessed day with you.',
      signOff: p.names,
      blessing: 'Jazakallahu Khairan',
    },

    theme: {
      motif: 'islamic',
      colors: {
        ivory: '#FBF8F0',
        paper: '#F2ECDC',
        champagne: '#E8DAB6',
        gold: '#B8954A',
        goldDeep: '#765720',
        sage: '#5F8D7A',
        sageDeep: '#123B31',
        blush: '#EADFC4',
        ink: '#20251F',
        inkSoft: '#525A50',
        wax: '#1B5242',
        night: '#0D2620',
        saffron: '#C9A24D',
      },
    },

    meta: {
      title: `${p.names} · Wedding · Save the Date · ${p.dateLabel}`,
      description: `Save the date — you are cordially invited to the wedding of ${p.one} and ${p.two} on ${p.dateLabel} at ${p.venueName}, ${p.city}.`,
      locale: 'en-IN',
    },
  }
}
