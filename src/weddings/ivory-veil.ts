import type { WeddingConfig } from '../config/types'
import { emerald } from './emerald'
import type { Env } from './private'

/**
 * "Ivory Veil" design — same couple, date, events and wording as `emerald.ts`
 * (private details from `.env`); only the look differs: a full-screen embroidered
 * lace arch behind sheer veil curtains, tied with a satin bow the guest unties.
 *
 * Build it with:  npm run build:veil   (VITE_WEDDING=ivory-veil)
 */
export function ivoryVeil(env: Env): WeddingConfig {
  const base = emerald(env)
  return {
    ...base,
    id: 'ivory-veil',
    invitation: { ...base.invitation, envelopeLine: 'Untie the ribbon to open your invitation' },
    theme: {
      motif: 'lace',
      opening: 'veil',
      colors: {
        ivory: '#FDFBF7',
        paper: '#F6F1E9',
        champagne: '#EADFCD',
        gold: '#B89C6E',
        goldDeep: '#7A5F3B',
        sage: '#B7B09F',
        // the wedding chapter and countdown sit on a warm, deep taupe instead of emerald
        sageDeep: '#6E5D50',
        blush: '#F2E6DE',
        ink: '#2F2A26',
        inkSoft: '#6A615A',
        wax: '#CBB89A',
        night: '#4A3E36',
        saffron: '#D8BC90',
      },
    },
  }
}
