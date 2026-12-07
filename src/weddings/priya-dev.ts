import type { WeddingConfig } from '../config/types'

/**
 * SAMPLE WEDDING #2 — fictional content that shows how one codebase serves many
 * couples: different names, palette, events (including a `custom` Sangeet) and
 * no Mehendi. Build it with `VITE_WEDDING=priya-dev npm run dev`.
 */
export const priyaDev: WeddingConfig = {
  id: 'priya-dev',

  couple: {
    partnerOne: {
      firstName: 'Priya',
      fullName: 'Priya Nair',
      parentage: 'Daughter of Mrs. Asha & Mr. Suresh Nair',
      bio: 'A marine biologist who knows the name of every shell on the Konkan coast, and who still cannot whistle.',
    },
    partnerTwo: {
      firstName: 'Dev',
      fullName: 'Dev Kapoor',
      parentage: 'Son of Mrs. Neelam & Mr. Arun Kapoor',
      bio: 'A chef who plans holidays around street food, and who learned to whistle just so he could teach her.',
    },
    initials: ['P', 'D'],
  },

  date: '2027-11-20T17:00:00+05:30',
  timezone: 'Asia/Kolkata',
  locationLabel: 'South Goa',

  invitation: {
    eyebrow: 'With the blessings of our families',
    message: 'invite you to the shore, where the sea meets the sky, to witness the beginning of our life together.',
    envelopeLine: 'A letter from the coast',
    defaultGuest: 'Dear friend',
  },

  story: {
    title: 'How we met',
    intro: 'A beach clean-up, a borrowed pair of gloves, and a sunset neither of us wanted to end.',
    chapters: [
      { marker: '2020', title: 'Borrowed gloves', text: 'He forgot gloves to a beach clean-up. She had a spare pair — and opinions about his technique.' },
      { marker: '2023', title: 'Kitchen experiments', text: 'Every Sunday, a new recipe; every Sunday, she rated it out of ten. He has never been given a ten.' },
      { marker: '2027', title: 'Ten out of ten', text: 'He finally asked the question. She gave it a ten.' },
    ],
  },

  events: [
    {
      id: 'haldi',
      style: 'haldi',
      name: 'Haldi',
      subtitle: 'Sunshine by the sea',
      start: '2027-11-19T10:00:00+05:30',
      venueName: 'The Palm Lawn, Casa Maré',
      address: 'Agonda Beach, South Goa 403702',
      description: 'Turmeric, coconut water and a morning swim if you dare.',
      dressCode: 'Yellow',
    },
    {
      id: 'sangeet',
      style: 'custom',
      name: 'Sangeet',
      subtitle: 'Songs, dance & a little rivalry',
      start: '2027-11-19T19:30:00+05:30',
      venueName: 'The Deck, Casa Maré',
      address: 'Agonda Beach, South Goa 403702',
      description: 'Both families have been rehearsing for months. Bring your loudest cheer.',
      dressCode: 'Festive & bright',
    },
    {
      id: 'wedding',
      style: 'ceremony',
      name: 'The Wedding',
      subtitle: 'At golden hour',
      start: '2027-11-20T17:00:00+05:30',
      venueName: 'The Shoreline, Casa Maré',
      address: 'Agonda Beach, South Goa 403702',
      description: 'Barefoot on the sand, with the sea as our witness.',
      dressCode: 'Pastels · light fabrics',
    },
    {
      id: 'reception',
      style: 'reception',
      name: 'Reception',
      subtitle: 'Dinner under the stars',
      start: '2027-11-20T20:30:00+05:30',
      venueName: 'The Cove, Casa Maré',
      address: 'Agonda Beach, South Goa 403702',
      description: 'A long table, a longer playlist.',
    },
  ],

  venue: {
    name: 'Casa Maré',
    address: 'Agonda Beach, South Goa 403702',
    city: 'Goa',
    coordinates: { lat: 15.0449, lng: 73.9858 },
    description: 'A beach house of whitewashed walls and bougainvillea, right on the sand.',
    travel: [
      { icon: 'plane', title: 'By air', text: 'Manohar International (GOX) or Dabolim (GOI), about 75 minutes by road.' },
      { icon: 'train', title: 'By rail', text: 'Canacona station is 10 minutes away.' },
    ],
    stays: [{ name: 'Casa Maré', text: 'Guest cottages held until 1 October.' }],
  },

  rsvp: {
    enabled: true,
    deadline: '2027-10-01T23:59:00+05:30',
    maxGuests: 4,
    provider: { type: 'none' },
    contact: { label: 'Priya & Dev', email: 'hello@example.com' },
  },

  music: { enabled: true, startOnOpen: false, volume: 0.45 },

  share: { message: 'Priya & Dev are getting married in Goa — 20 November 2027:' },

  thankYou: {
    title: 'See you on the shore',
    message: 'Thank you for being part of our story. Bring sunscreen, and your dancing shoes.',
    signOff: 'Priya & Dev',
  },

  theme: {
    colors: {
      ivory: '#FCF8F5',
      paper: '#F6ECE7',
      champagne: '#EDD9CF',
      gold: '#B98A6E',
      goldDeep: '#7D5543',
      sage: '#8FA3A0',
      sageDeep: '#3E5653',
      blush: '#EEC9C2',
      ink: '#2B2626',
      inkSoft: '#5E5352',
      wax: '#8C3F4B',
      night: '#1B2530',
      saffron: '#E0A54A',
    },
  },

  meta: {
    title: 'Priya & Dev · 20 November 2027 · Goa',
    description: 'You are invited to celebrate the wedding of Priya Nair and Dev Kapoor in South Goa.',
    locale: 'en-IN',
  },
}
