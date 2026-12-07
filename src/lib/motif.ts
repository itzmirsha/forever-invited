import { wedding } from '../config'

/** The ornament family chosen in the theme (botanical by default). */
export const motif = wedding.theme.motif ?? 'botanical'
export const isIslamic = motif === 'islamic'
export const isLace = motif === 'lace'

/** Muslim wording (duas, Alhamdulillah) — follows the content, not the ornament style. */
export const islamicWording = isIslamic || wedding.invitation.blessing?.lang === 'ar'
