import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'
import type { WeddingConfig } from '../src/config/types'
import { branch, blossomPetals, octagramPath, scallopPath } from '../src/decor/geometry'
import { dateParts, longDate, timeOf } from '../src/lib/date'
import { themeToCss } from '../src/lib/theme'
import { woffToSfnt } from './woff'

/**
 * Build-time branding for the selected wedding:
 *  - SEO, Open Graph, Twitter and JSON-LD tags in index.html
 *  - a <noscript> invitation so the essentials survive without JavaScript
 *  - theme colours inlined to avoid a flash of unstyled colour
 *  - favicon.svg, apple-touch-icon.png and og-image.png generated from the config
 */

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const coupleNames = (w: WeddingConfig) => `${w.couple.partnerOne.firstName} & ${w.couple.partnerTwo.firstName}`

function absolute(w: WeddingConfig, path: string) {
  if (/^https?:\/\//.test(path)) return path
  return w.meta.siteUrl ? w.meta.siteUrl.replace(/\/$/, '') + path : path
}

function headTags(w: WeddingConfig) {
  const og = absolute(w, w.meta.ogImage ?? '/og-image.png')
  const c = w.theme.colors
  const ogLocale = w.meta.locale.replace('-', '_')
  const firstEvent = [...w.events].sort((a, b) => a.start.localeCompare(b.start))[0]
  const lastEvent = [...w.events].sort((a, b) => (b.end ?? b.start).localeCompare(a.end ?? a.start))[0]
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: `Wedding of ${w.couple.partnerOne.fullName} & ${w.couple.partnerTwo.fullName}`,
    startDate: firstEvent?.start ?? w.date,
    endDate: lastEvent?.end ?? lastEvent?.start ?? w.date,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: w.venue.name,
      address: w.venue.address,
      geo: { '@type': 'GeoCoordinates', latitude: w.venue.coordinates.lat, longitude: w.venue.coordinates.lng },
    },
    image: [og],
    description: w.meta.description,
  }

  return [
    `<title>${esc(w.meta.title)}</title>`,
    `<meta name="description" content="${esc(w.meta.description)}" />`,
    `<meta name="theme-color" content="${c.ivory}" />`,
    `<meta name="color-scheme" content="light" />`,
    `<meta name="format-detection" content="telephone=no" />`,
    w.meta.siteUrl ? `<link rel="canonical" href="${esc(w.meta.siteUrl)}" />` : '',
    `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />`,
    `<link rel="apple-touch-icon" href="/apple-touch-icon.png" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(coupleNames(w))}" />`,
    `<meta property="og:title" content="${esc(w.meta.title)}" />`,
    `<meta property="og:description" content="${esc(w.meta.description)}" />`,
    `<meta property="og:image" content="${esc(og)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(`Wedding invitation of ${coupleNames(w)}`)}" />`,
    `<meta property="og:locale" content="${esc(ogLocale)}" />`,
    w.meta.siteUrl ? `<meta property="og:url" content="${esc(w.meta.siteUrl)}" />` : '',
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(w.meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(w.meta.description)}" />`,
    `<meta name="twitter:image" content="${esc(og)}" />`,
    `<style>:root{${themeToCss(c)}}html{background:${c.ivory};color:${c.ink}}</style>`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
  ]
    .filter(Boolean)
    .join('\n    ')
}

function noscript(w: WeddingConfig) {
  const { timezone: tz, meta } = w
  const events = w.events
    .map(
      (e) =>
        `<li style="margin:0 0 1.2em"><strong style="font-size:1.25em;font-weight:500">${esc(e.name)}</strong><br/>${esc(
          longDate(e.start, tz, meta.locale),
        )} · ${esc(timeOf(e.start, tz, meta.locale))}<br/>${esc(e.venueName)}</li>`,
    )
    .join('')
  return `<noscript>
      <main style="max-width:36rem;margin:0 auto;padding:4rem 1.5rem;text-align:center;font-family:Georgia,serif;line-height:1.6">
        <p style="letter-spacing:.3em;text-transform:uppercase;font-size:.75rem">${esc(w.invitation.eyebrow)}</p>
        <h1 style="font-weight:300;font-size:3rem;margin:.5rem 0">${esc(coupleNames(w))}</h1>
        <p style="font-style:italic">${esc(w.invitation.message)}</p>
        <p>${esc(longDate(w.date, tz, meta.locale))} · ${esc(w.locationLabel)}</p>
        <ul style="list-style:none;padding:0;margin:2.5rem 0">${events}</ul>
        <p>${esc(w.venue.name)}<br/>${esc(w.venue.address)}</p>
        <p style="margin-top:2rem;font-size:.9rem">Enable JavaScript for the full invitation, map and RSVP.</p>
      </main>
    </noscript>`
}

/* ─────────────────────────── generated artwork ─────────────────────────── */

function sprayMarkup(x: number, y: number, angle: number, scale: number, stroke: string, fill: string, seed: number) {
  const parts: string[] = []
  const stems = [
    branch({ x: 0, y: 0, length: 210, angle: angle, bend: 0.18, leaves: 8, seed }),
    branch({ x: 0, y: 0, length: 150, angle: angle - 32, bend: -0.22, leaves: 6, seed: seed + 1 }),
    branch({ x: 0, y: 0, length: 120, angle: angle + 30, bend: 0.25, leaves: 5, seed: seed + 2 }),
  ]
  for (const b of stems) {
    parts.push(`<path d="${b.stem}" fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round"/>`)
    for (const l of b.leaves)
      parts.push(`<path d="${l.d}" transform="translate(${l.x} ${l.y}) rotate(${l.angle})" fill="${fill}" fill-opacity=".55" stroke="${stroke}" stroke-width="1"/>`)
  }
  const tip = stems[1].tip
  for (const p of blossomPetals(16, 5))
    parts.push(`<path d="${p.d}" transform="translate(${tip.x} ${tip.y}) rotate(${p.angle})" fill="#fff" fill-opacity=".7" stroke="${stroke}" stroke-width="1"/>`)
  parts.push(`<circle cx="${tip.x}" cy="${tip.y}" r="3.5" fill="${stroke}"/>`)
  return `<g transform="translate(${x} ${y}) scale(${scale})">${parts.join('')}</g>`
}

function ogSvg(w: WeddingConfig) {
  const c = w.theme.colors
  const p = dateParts(w.date, w.timezone, w.meta.locale)
  const [i1, i2] = w.couple.initials
  const islamic = w.theme.motif === 'islamic'
  const lace = w.theme.motif === 'lace'
  // lace: an embroidered posy at each corner and a pearl string inside the frame
  const petal = (r: number) =>
    `M0 0C${-0.62 * r} ${-0.3 * r} ${-0.58 * r} ${-1.05 * r} 0 ${-1.02 * r}C${0.58 * r} ${-1.05 * r} ${0.62 * r} ${-0.3 * r} 0 0Z`
  const flower = (x: number, y: number, r: number, rot: number) =>
    `<g transform="translate(${x} ${y}) rotate(${rot})">${[0, 72, 144, 216, 288]
      .map((a) => `<path d="${petal(r)}" transform="rotate(${a})" fill="#FFFDF8" stroke="${c.gold}" stroke-width="1"/>`)
      .join('')}<circle r="${r * 0.3}" fill="${c.champagne}" stroke="${c.gold}" stroke-width=".8"/></g>`
  const posy = (x: number, y: number) =>
    [
      [0, 0, 22, 0],
      [30, 14, 13, 20],
      [14, 32, 12, 40],
      [-26, 18, 11, 10],
      [22, -24, 10, 30],
      [-14, -28, 9, 50],
    ]
      .map(([dx, dy, r, rot]) => flower(x + dx * Math.sign(600 - x), y + dy * Math.sign(315 - y), r, rot))
      .join('')
  const pearls = Array.from({ length: 56 }, (_, i) => 60 + i * 19.6)
    .map(
      (x) =>
        `<circle cx="${x}" cy="50" r="2.6" fill="#FFFDF8" stroke="${c.gold}" stroke-width=".7"/><circle cx="${x}" cy="580" r="2.6" fill="#FFFDF8" stroke="${c.gold}" stroke-width=".7"/>`,
    )
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="bg" cx="50%" cy="45%" r="75%">
      <stop offset="0" stop-color="${c.ivory}"/><stop offset="1" stop-color="${c.paper}"/>
    </radialGradient>
    <radialGradient id="wax" cx="40%" cy="35%" r="70%">
      <stop offset="0" stop-color="${c.wax}" stop-opacity=".75"/><stop offset=".6" stop-color="${c.wax}"/><stop offset="1" stop-color="#000" stop-opacity=".35"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect x="26" y="26" width="1148" height="578" fill="none" stroke="${c.gold}" stroke-width="1.5"/>
  <rect x="36" y="36" width="1128" height="558" fill="none" stroke="${c.gold}" stroke-width=".8" stroke-opacity=".7"/>
  ${
    lace
      ? `${pearls}${posy(78, 78)}${posy(1122, 78)}${posy(78, 552)}${posy(1122, 552)}`
      : islamic
      ? [
          [88, 88],
          [1112, 88],
          [88, 542],
          [1112, 542],
        ]
          .map(
            ([x, y]) =>
              `<g transform="translate(${x} ${y})" fill="none" stroke="${c.gold}" stroke-width="1.3"><path d="${octagramPath(34)}"/><path d="${octagramPath(20)}" transform="rotate(22.5)"/><circle r="7" fill="${c.sageDeep}" stroke="none"/></g>`,
          )
          .join('')
      : `${sprayMarkup(70, 590, -62, 1.05, c.sageDeep, c.sage, 3)}${sprayMarkup(1130, 40, 118, 1.05, c.sageDeep, c.sage, 7)}`
  }
  ${
    w.invitation.blessing
      ? `<text x="600" y="128" text-anchor="middle" direction="rtl" font-family="Amiri" font-weight="700" font-size="50" fill="${c.goldDeep}">${esc(w.invitation.blessing.text)}</text>`
      : `<g transform="translate(600 118)">
    <path d="${scallopPath(52, 22, 0.08)}" fill="url(#wax)"/>
    <circle r="38" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.4"/>
    <text y="12" text-anchor="middle" font-family="Cormorant Garamond" font-size="36" font-weight="500" fill="#F6E7D6" fill-opacity=".92">${esc(i1)}<tspan font-family="Pinyon Script" font-size="26" dx="2" dy="-2">&amp;</tspan><tspan dx="2" dy="2">${esc(i2)}</tspan></text>
  </g>`
  }
  <text x="600" y="226" text-anchor="middle" font-family="Jost" font-weight="500" font-size="17" letter-spacing="7" fill="${c.goldDeep}">${w.events.some((e) => e.style === 'nikah') ? 'THE NIKAH OF' : 'SAVE THE DATE · THE WEDDING OF'}</text>
  <text x="600" y="356" text-anchor="middle" font-family="Cormorant Garamond" font-weight="300" font-size="128" fill="${c.ink}">${esc(
    w.couple.partnerOne.firstName,
  )}<tspan font-family="Pinyon Script" font-size="104" fill="${c.gold}" dx="22" dy="6">&amp;</tspan><tspan dx="22" dy="-6">${esc(w.couple.partnerTwo.firstName)}</tspan></text>
  <line x1="470" y1="418" x2="560" y2="418" stroke="${c.gold}" stroke-width="1"/>
  <line x1="640" y1="418" x2="730" y2="418" stroke="${c.gold}" stroke-width="1"/>
  <path d="M600 410l8 8-8 8-8-8z" fill="none" stroke="${c.gold}" stroke-width="1.2"/>
  <text x="600" y="478" text-anchor="middle" font-family="Cormorant Garamond" font-style="italic" font-size="38" fill="${c.ink}">${esc(
    `${p.weekday}, ${p.day} ${p.month} ${p.year}`,
  )}</text>
  <text x="600" y="530" text-anchor="middle" font-family="Jost" font-weight="500" font-size="16" letter-spacing="6" fill="${c.inkSoft}">${esc(
    w.locationLabel.toUpperCase(),
  )}</text>
</svg>`
}

function faviconSvg(w: WeddingConfig, size = 64) {
  const c = w.theme.colors
  const [i1, i2] = w.couple.initials
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="${c.wax}"/>
  <circle cx="32" cy="32" r="25" fill="none" stroke="#F6E7D6" stroke-opacity=".45" stroke-width="1.2"/>
  <text x="32" y="41" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-size="25" font-weight="500" fill="#F6E7D6">${esc(i1)}${esc(i2)}</text>
</svg>`
}

const FONT_FILES = [
  '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-300-normal.woff',
  '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-italic.woff',
  '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff',
  '@fontsource/pinyon-script/files/pinyon-script-latin-400-normal.woff',
  '@fontsource/jost/files/jost-latin-500-normal.woff',
  '@fontsource/amiri/files/amiri-arabic-700-normal.woff',
]

async function renderPng(svg: string, width: number, root: string): Promise<Buffer | null> {
  try {
    const require = createRequire(join(root, 'package.json'))
    const { Resvg } = (await import('@resvg/resvg-js')) as typeof import('@resvg/resvg-js')
    const cacheDir = join(root, 'node_modules', '.cache', 'invitation-fonts')
    if (!existsSync(cacheDir)) mkdirSync(cacheDir, { recursive: true })
    const fontFiles = FONT_FILES.map((f) => {
      const out = join(cacheDir, f.split('/').pop()!.replace('.woff', '.ttf'))
      if (!existsSync(out)) writeFileSync(out, woffToSfnt(readFileSync(require.resolve(f))))
      return out
    })
    const r = new Resvg(svg, {
      fitTo: { mode: 'width', value: width },
      font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Cormorant Garamond' },
    })
    return r.render().asPng()
  } catch (err) {
    console.warn('[invitation] Could not render PNG artwork:', (err as Error).message)
    return null
  }
}

export function invitationPlugin(wedding: WeddingConfig): Plugin {
  let root = process.cwd()
  const assets = new Map<string, () => Promise<Buffer | string | null>>()
  const memo = new Map<string, Promise<Buffer | string | null>>()
  const get = (name: string) => {
    if (!memo.has(name)) memo.set(name, assets.get(name)!())
    return memo.get(name)!
  }

  assets.set('favicon.svg', async () => faviconSvg(wedding))
  assets.set('apple-touch-icon.png', async () => renderPng(faviconSvg(wedding, 180).replace('rx="14"', 'rx="0"'), 180, root))
  if (!wedding.meta.ogImage) assets.set('og-image.png', async () => renderPng(ogSvg(wedding), 1200, root))

  return {
    name: 'invitation-branding',
    configResolved(cfg) {
      root = cfg.root
    },
    transformIndexHtml(html) {
      return html
        .replace('<html lang="en">', `<html lang="${esc(wedding.meta.locale)}" data-motif="${wedding.theme.motif ?? 'botanical'}">`)
        .replace('<!--invitation:head-->', headTags(wedding))
        .replace('<!--invitation:noscript-->', noscript(wedding))
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const name = req.url?.split('?')[0].replace(/^\//, '') ?? ''
        if (!assets.has(name)) return next()
        const body = await get(name)
        if (!body) return next()
        res.setHeader('Content-Type', name.endsWith('.svg') ? 'image/svg+xml' : 'image/png')
        res.setHeader('Cache-Control', 'no-cache')
        res.end(body)
      })
    },
    async generateBundle() {
      for (const name of assets.keys()) {
        const source = await get(name)
        if (source) this.emitFile({ type: 'asset', fileName: name, source })
      }
    },
  }
}

