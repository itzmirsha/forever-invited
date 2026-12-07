import type { Motif, ThemeColors } from '../config/types'

const toVar = (key: string) => '--c-' + key.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())

/** `{ goldDeep: '#7F6233' }` → `--c-gold-deep:#7F6233;` (consumed by Tailwind tokens in index.css). */
export function themeToCss(colors: ThemeColors) {
  return Object.entries(colors)
    .map(([k, v]) => `${toVar(k)}:${v};`)
    .join('')
}

export function applyTheme(colors: ThemeColors, motif: Motif = 'botanical', el: HTMLElement = document.documentElement) {
  for (const [k, v] of Object.entries(colors)) el.style.setProperty(toVar(k), v)
  el.dataset.motif = motif
}
