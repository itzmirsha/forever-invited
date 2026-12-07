import type { WeddingConfig } from '../config/types'

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SAMPLE WEDDING — every value in this file is placeholder content.
 *  Names, dates, venues, phone numbers and families are fictional.
 *  Replace them (or copy this file for a new couple) before sharing.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const meeraAarav: WeddingConfig = {
  id: 'meera-aarav',

  couple: {
    partnerOne: {
      firstName: 'Meera',
      fullName: 'Meera Iyer',
      parentage: 'Daughter of Mrs. Lakshmi & Mr. Rajan Iyer',
      bio: 'An architect who sketches doorways in every city she visits, Meera believes a good home is built from light, books and Sunday filter coffee.',
    },
    partnerTwo: {
      firstName: 'Aarav',
      fullName: 'Aarav Malhotra',
      parentage: 'Son of Mrs. Kavita & Mr. Vikram Malhotra',
      bio: 'A cellist turned product designer, Aarav still plays to an audience of one — and swears every melody he has written since 2019 was about her.',
    },
    initials: ['M', 'A'],
    hashtag: '#MeeraWedsAarav',
  },

  date: '2027-02-12T19:30:00+05:30',
  timezone: 'Asia/Kolkata',
  locationLabel: 'Udaipur, Rajasthan',

  invitation: {
    eyebrow: 'Together with their families',
    message:
      'request the pleasure of your company as we begin our forever — beside the lakes, beneath the February stars, surrounded by everyone we love.',
    envelopeLine: 'You are cordially invited',
    defaultGuest: 'Our dearest guest',
  },

  story: {
    title: 'Our Story',
    intro:
      'Two people, one overdue library book, and a conversation that has not paused since.',
    chapters: [
      {
        marker: '2019',
        title: 'The last copy',
        text: 'A rainy afternoon in a Bengaluru library, both reaching for the last copy of the same poetry collection. He let her have it. She made him wait two weeks to return it.',
      },
      {
        marker: '2021',
        title: 'Monsoon letters',
        text: 'Separated by two cities, they wrote actual letters — sketches from her, half-finished melodies from him. The postman began to recognise them both.',
      },
      {
        marker: '2025',
        title: 'A question on the ghats',
        text: 'At sunrise in Varanasi, between marigolds and temple bells, he played the song he had written for her — and asked the only question that mattered.',
      },
      {
        marker: '2027',
        title: 'Forever begins',
        text: 'Now we would love for you to be there as the next chapter is written, in the city of lakes.',
      },
    ],
  },

  events: [
    {
      id: 'mehendi',
      style: 'mehendi',
      name: 'Mehendi',
      subtitle: 'An afternoon of henna & song',
      start: '2027-02-10T15:00:00+05:30',
      end: '2027-02-10T19:00:00+05:30',
      venueName: 'The Garden Courtyard, Amaira Lake Palace',
      address: 'Lake Pichola, Udaipur, Rajasthan 313001',
      description:
        'Intricate henna, folk musicians, chai in kulhads and far too many sweets. Come early, find a cushion and let the artists work their magic.',
      dressCode: 'Greens & florals',
    },
    {
      id: 'haldi',
      style: 'haldi',
      name: 'Haldi',
      subtitle: 'Turmeric, sunshine & laughter',
      start: '2027-02-11T10:30:00+05:30',
      end: '2027-02-11T13:30:00+05:30',
      venueName: 'Poolside Terrace, Amaira Lake Palace',
      address: 'Lake Pichola, Udaipur, Rajasthan 313001',
      description:
        'A joyful, messy morning of blessings and turmeric. Wear something you do not mind turning yellow — marigold petals will be flying.',
      dressCode: 'Yellows & whites',
    },
    {
      id: 'wedding',
      style: 'ceremony',
      name: 'The Wedding',
      subtitle: 'Vivaah · beneath the stars',
      start: '2027-02-12T19:30:00+05:30',
      end: '2027-02-12T23:30:00+05:30',
      venueName: 'The Lake Pavilion, Amaira Lake Palace',
      address: 'Lake Pichola, Udaipur, Rajasthan 313001',
      description:
        'Under a mandap of jasmine and candlelight, with the sacred fire as witness, we will take our seven steps together. The baraat arrives at 7:30 pm — the pheras follow at the auspicious hour.',
      dressCode: 'Traditional Indian formal',
    },
    {
      id: 'reception',
      style: 'reception',
      name: 'Reception',
      subtitle: 'An evening of celebration',
      start: '2027-02-13T20:00:00+05:30',
      end: '2027-02-14T00:30:00+05:30',
      venueName: 'The Durbar Hall, Amaira Lake Palace',
      address: 'Lake Pichola, Udaipur, Rajasthan 313001',
      description:
        'Dinner, dancing and a toast to new beginnings. The night belongs to everyone who made our story — we will see you on the dance floor.',
      dressCode: 'Black tie · Indo-western welcome',
    },
  ],

  gallery: {
    title: 'Moments',
    intro: 'A few frames from the chapters so far.',
    // Add photographs here (WebP/AVIF, ~1600px long edge), e.g.
    // { src: '/images/gallery/01.webp', alt: '…', width: 1200, height: 1500, caption: '…' },
    // The gallery stays hidden until at least one image is listed.
    images: [],
  },

  venue: {
    name: 'Amaira Lake Palace',
    address: 'Lake Pichola, Old City, Udaipur, Rajasthan 313001',
    city: 'Udaipur',
    coordinates: { lat: 24.5764, lng: 73.68 },
    description:
      'A white-marble haveli on the western shore of Lake Pichola. All four celebrations are hosted on the palace grounds — no transfers needed once you arrive.',
    travel: [
      {
        icon: 'plane',
        title: 'By air',
        text: 'Maharana Pratap Airport (UDR) is 35 minutes away. We will run complimentary shuttles on 9 & 10 February — share your flight details when you RSVP.',
      },
      {
        icon: 'train',
        title: 'By rail',
        text: 'Udaipur City station (UDZ) is a 15-minute drive. Pre-paid taxis wait outside the main exit.',
      },
      {
        icon: 'sun',
        title: 'Weather',
        text: 'February days are warm and golden (around 26°C); evenings by the lake turn cool, so bring a shawl.',
      },
    ],
    stays: [
      {
        name: 'Amaira Lake Palace',
        text: 'Rooms are held for guests under “Meera & Aarav” until 10 January.',
        phone: '+91 00000 00000',
      },
      {
        name: 'Haveli Ambrai Guesthouse',
        text: 'A charming heritage stay, a 6-minute boat ride across the lake.',
        url: 'https://example.com',
      },
    ],
  },

  rsvp: {
    enabled: true,
    deadline: '2027-01-15T23:59:00+05:30',
    maxGuests: 6,
    // Connect a real service before sharing — see README › RSVP.
    provider: { type: 'none' },
    contact: { label: 'Riya (Meera’s sister)', phone: '+91 00000 00000', email: 'rsvp@example.com' },
  },

  music: {
    enabled: true,
    // Add your own licensed track, e.g. '/audio/our-song.mp3'. Without it a gentle
    // generative melody plays.
    title: 'A little melody for you',
    startOnOpen: true,
    volume: 0.5,
  },

  share: {
    message: 'Meera & Aarav are getting married in Udaipur — 12 February 2027. Here is your invitation:',
  },

  thankYou: {
    title: 'With love & gratitude',
    message:
      'Your presence is the greatest gift we could ask for. Thank you for being part of our story — we cannot wait to celebrate with you by the lake.',
    signOff: 'Meera & Aarav',
  },

  theme: {
    colors: {
      ivory: '#FBF7F0',
      paper: '#F4ECDF',
      champagne: '#E8DAC0',
      gold: '#B8955A',
      goldDeep: '#7F6233',
      sage: '#8E9C7E',
      sageDeep: '#45523F',
      blush: '#EBCFC5',
      ink: '#2D2924',
      inkSoft: '#5F574C',
      wax: '#7E3B35',
      night: '#1D2520',
      saffron: '#D9A13B',
    },
  },

  meta: {
    // siteUrl: 'https://meera-and-aarav.example.com',
    title: 'Meera & Aarav · 12 February 2027 · Udaipur',
    description:
      'You are invited to celebrate the wedding of Meera Iyer and Aarav Malhotra, 10–13 February 2027 at Lake Pichola, Udaipur.',
    locale: 'en-IN',
  },
}
