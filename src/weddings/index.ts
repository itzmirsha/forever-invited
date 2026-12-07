import type { WeddingConfig } from '../config/types'
import { emerald } from './emerald'
import { ivoryVeil } from './ivory-veil'
import { meeraAarav } from './meera-aarav'
import { priyaDev } from './priya-dev'
import type { Env } from './private'

/**
 * Registry of every invitation this codebase can build.
 * Select one with the `VITE_WEDDING` environment variable (see `.env.example`).
 * Real designs read their private details (names, date, venue, phone) from `.env`.
 */
const weddings: Record<string, (env: Env) => WeddingConfig> = {
  emerald,
  'ivory-veil': ivoryVeil,
  [meeraAarav.id]: () => meeraAarav,
  [priyaDev.id]: () => priyaDev,
}

export const DEFAULT_WEDDING_ID = 'emerald'

export function resolveWedding(env: Env): WeddingConfig {
  const id = env.VITE_WEDDING
  if (id && !weddings[id]) console.warn(`[invitation] Unknown wedding "${id}", using "${DEFAULT_WEDDING_ID}".`)
  return weddings[id && weddings[id] ? id : DEFAULT_WEDDING_ID](env)
}
