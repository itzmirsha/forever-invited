/**
 * Type-safe data model for an invitation.
 *
 * Every piece of content the site renders comes from a `WeddingConfig`.
 * To create a new invitation, copy `src/weddings/meera-aarav.ts`, change the
 * values, and register it in `src/weddings/index.ts`.
 *
 * Keep config files free of browser-only APIs (no `window`, no `import.meta.env`):
 * the build also reads them in Node to generate SEO tags, the favicon and the
 * Open Graph preview image.
 */

/** ISO-8601 date-time WITH an explicit offset, e.g. `2027-02-12T19:30:00+05:30`. */
export type ISODateTime = string

/** A path under `/public` (e.g. `/images/couple/bride.webp`) or an absolute URL. */
export type AssetPath = string

export interface ImageAsset {
  src: AssetPath
  /** Describe what is in the picture; never leave this empty. */
  alt: string
  /** Intrinsic size, used to reserve space and prevent layout shift. */
  width: number
  height: number
  /** Optional responsive sources, e.g. `/img/a-800.webp 800w, /img/a-1600.webp 1600w`. */
  srcSet?: string
  caption?: string
}

export interface Person {
  firstName: string
  fullName: string
  /** e.g. "Daughter of Mrs. Lakshmi & Mr. Rajan Iyer" */
  parentage?: string
  /** One short paragraph, written warmly (optional). */
  bio?: string
  /** Optional portrait. Without one, an illustrated monogram plate is shown. */
  photo?: ImageAsset
}

export interface StoryChapter {
  /** Short label shown large, e.g. "2019" or "Spring '21". */
  marker: string
  title: string
  text: string
}

/**
 * Each style has its own visual treatment. Use `custom` for anything else
 * (Sangeet, Cocktail night, Brunch…) — it receives a refined generic layout.
 */
export type EventStyle = 'mehendi' | 'haldi' | 'ceremony' | 'nikah' | 'wedding' | 'reception' | 'custom'

export interface WeddingEvent {
  id: string
  style: EventStyle
  name: string
  /** A secondary title, e.g. "Vivaah" or "Pheras at dusk". */
  subtitle?: string
  start: ISODateTime
  end?: ISODateTime
  venueName: string
  address: string
  /** Optional link for this event's location; falls back to the main venue. */
  mapUrl?: string
  description: string
  dressCode?: string
  image?: ImageAsset
}

export type TravelIcon = 'plane' | 'train' | 'car' | 'hotel' | 'info' | 'sun'

export interface TravelNote {
  icon: TravelIcon
  title: string
  text: string
}

export interface Accommodation {
  name: string
  text: string
  url?: string
  phone?: string
}

export interface Venue {
  name: string
  address: string
  city: string
  coordinates: { lat: number; lng: number }
  /**
   * A place name Google Maps can find (e.g. "Town Hall, Springfield").
   * When set, the map and directions use it instead of the coordinates.
   */
  mapQuery?: string
  /**
   * URL loaded in the map iframe. Any Google Maps embed URL works.
   * When omitted, an embed is built from `coordinates` (no API key required).
   */
  mapEmbedUrl?: string
  /** "Get directions" link. Built from `coordinates` when omitted. */
  directionsUrl?: string
  description?: string
  travel: TravelNote[]
  stays: Accommodation[]
}

/** Where RSVP submissions go. Nothing is ever reported as sent unless a real request succeeds. */
export type RsvpProvider =
  /** Not connected yet: the form explains how to reply instead and never fakes success. */
  | { type: 'none' }
  /**
   * Any HTTPS endpoint that accepts a POST: Formspree, Getform, a Google Apps Script
   * web app, or your own API. A 2xx response counts as success.
   */
  | { type: 'endpoint'; url: string; encoding?: 'json' | 'form'; headers?: Record<string, string> }
  /** EmailJS (https://www.emailjs.com) via its REST API — no SDK needed. */
  | { type: 'emailjs'; serviceId: string; templateId: string; publicKey: string }

export interface RsvpConfig {
  enabled: boolean
  /** Reply-by date shown on the card. */
  deadline?: ISODateTime
  maxGuests: number
  provider: RsvpProvider
  /** Shown when the provider is `none` or a submission fails. */
  contact?: { label: string; phone?: string; email?: string }
}

export interface MusicConfig {
  enabled: boolean
  /**
   * An audio file under /public (mp3/m4a/ogg) you have the rights to use.
   * When omitted, a soft generative music-box melody is synthesised in the browser.
   */
  src?: AssetPath
  title?: string
  /** Begin playing when the guest taps "Open" (a user gesture, so this is not autoplay). */
  startOnOpen: boolean
  volume?: number
}

export interface ThemeColors {
  /** Page background. */
  ivory: string
  /** Slightly deeper paper tone for alternating sections. */
  paper: string
  champagne: string
  gold: string
  /** Gold used for text — keep it dark enough to read on ivory. */
  goldDeep: string
  sage: string
  sageDeep: string
  blush: string
  ink: string
  inkSoft: string
  /** Wax seal colour. */
  wax: string
  /** Evening / reception background. */
  night: string
  /** Haldi accent. */
  saffron: string
}

/**
 * The ornament family used throughout the site.
 *  - botanical: leaves, blossoms, floral liner
 *  - islamic: geometric eight-point stars, mihrab arches, lanterns, calligraphy
 *  - lace: embroidered ivory lace, pearls, sheer veils and satin ribbon
 */
export type Motif = 'botanical' | 'islamic' | 'lace'

/**
 * The opening experience:
 *  - envelope: a wax-sealed envelope that opens and releases the card
 *  - veil: a full-screen lace arch behind sheer curtains, tied with a satin bow the guest unties
 */
export type Opening = 'envelope' | 'veil'

export interface ThemeConfig {
  colors: ThemeColors
  motif?: Motif
  /** Defaults to 'envelope'. */
  opening?: Opening
}

export interface MetaConfig {
  /** Public URL of the deployed invitation, without trailing slash. Needed for absolute OG URLs. */
  siteUrl?: string
  title: string
  description: string
  /** Custom social preview image (1200×630). When omitted, one is generated at build time. */
  ogImage?: AssetPath
  /** BCP-47 locale for date formatting, e.g. "en-IN". */
  locale: string
}

export interface WeddingConfig {
  /** Unique slug, used for storage keys and selecting the wedding at build time. */
  id: string
  couple: {
    /** Listed first in names and titles. */
    partnerOne: Person
    partnerTwo: Person
    /** Shown on the wax seal, favicon and footer. */
    initials: [string, string]
    hashtag?: string
  }
  /** The main ceremony — the countdown target. */
  date: ISODateTime
  /** IANA time zone the celebrations take place in, e.g. "Asia/Kolkata". */
  timezone: string
  /** Short place label, e.g. "Udaipur, Rajasthan". */
  locationLabel: string
  invitation: {
    /** Small line above the names. */
    eyebrow: string
    /** The romantic invitation line under the names. */
    message: string
    /** Line written on the envelope, e.g. "You are invited". */
    envelopeLine: string
    /** Greeting used when no guest name is given in the link (?to=…). */
    defaultGuest: string
    /** Opening invocation in its original script, e.g. the Bismillah. */
    blessing?: { text: string; lang: string; dir?: 'rtl' | 'ltr'; translation?: string }
    /** A verse or quotation, shown on the formal invitation. */
    verse?: { text: string; source: string }
    /**
     * The formal invitation wording. The couple's names are set large between
     * `before` and `after`; `from` is the hosts' line, `closing` the final request.
     */
    letter?: { from?: string; before: string; after: string; closing?: string }
  }
  /** Optional: omit to leave out the couple-story chapter. */
  story?: {
    title: string
    intro: string
    chapters: StoryChapter[]
  }
  events: WeddingEvent[]
  /** Optional: the gallery is hidden when there are no images. */
  gallery?: {
    title: string
    intro: string
    images: ImageAsset[]
  }
  venue: Venue
  rsvp: RsvpConfig
  music: MusicConfig
  share: {
    /** Text used by the native share sheet and WhatsApp. */
    message: string
  }
  thankYou: {
    title: string
    message: string
    signOff: string
    /** A short closing phrase in another language, e.g. Jazakallahu khairan. */
    blessing?: string
  }
  theme: ThemeConfig
  meta: MetaConfig
}
