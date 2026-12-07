import type { Venue } from '../config/types'

/** What Google Maps should look for: the named place when configured, else the coordinates. */
function target(v: Venue) {
  return v.mapQuery ? encodeURIComponent(v.mapQuery) : `${v.coordinates.lat},${v.coordinates.lng}`
}

/** Map iframe URL — a keyless Google Maps embed unless one is configured. */
export function mapEmbedUrl(v: Venue) {
  if (v.mapEmbedUrl) return v.mapEmbedUrl
  return `https://maps.google.com/maps?q=${target(v)}&z=15&output=embed`
}

export function directionsUrl(v: Venue) {
  if (v.directionsUrl) return v.directionsUrl
  return `https://www.google.com/maps/dir/?api=1&destination=${target(v)}`
}

export function searchUrl(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}
