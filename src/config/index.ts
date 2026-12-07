import { resolveWedding } from '../weddings'

/** The invitation being rendered, chosen at build time with `VITE_WEDDING` (details from `.env`). */
export const wedding = resolveWedding(import.meta.env as unknown as Record<string, string | undefined>)

export type * from './types'
