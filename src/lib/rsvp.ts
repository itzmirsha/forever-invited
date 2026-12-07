import type { RsvpProvider, WeddingConfig } from '../config/types'

export interface RsvpPayload {
  name: string
  contact: string
  attending: 'yes' | 'no'
  guests: number
  message: string
}

export class RsvpError extends Error {}

/**
 * The provider actually used: the config's, or — when the config says `none` —
 * an endpoint supplied through `VITE_RSVP_ENDPOINT` (keeps URLs out of git).
 */
export function effectiveProvider(w: WeddingConfig): RsvpProvider {
  const p = w.rsvp.provider
  const envUrl = import.meta.env.VITE_RSVP_ENDPOINT
  if (p.type === 'none' && envUrl) return { type: 'endpoint', url: envUrl }
  return p
}

export const isConnected = (w: WeddingConfig) => effectiveProvider(w).type !== 'none'

function body(p: RsvpPayload, w: WeddingConfig) {
  return {
    wedding: w.id,
    name: p.name,
    contact: p.contact,
    attending: p.attending === 'yes' ? 'Yes' : 'No',
    guests: p.attending === 'yes' ? p.guests : 0,
    message: p.message,
    submittedAt: new Date().toISOString(),
  }
}

/** Sends the reply. Resolves only when the service confirms it; otherwise throws `RsvpError`. */
export async function submitRsvp(payload: RsvpPayload, w: WeddingConfig): Promise<void> {
  const provider = effectiveProvider(w)
  if (provider.type === 'none') throw new RsvpError('Online replies are not connected yet.')

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)
  const data = body(payload, w)

  try {
    let res: Response
    if (provider.type === 'emailjs') {
      res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: provider.serviceId,
          template_id: provider.templateId,
          user_id: provider.publicKey,
          template_params: data,
        }),
        signal: controller.signal,
      })
    } else {
      const form = provider.encoding === 'form'
      res = await fetch(provider.url, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          ...(form ? {} : { 'Content-Type': 'application/json' }),
          ...provider.headers,
        },
        body: form ? new URLSearchParams(Object.entries(data).map(([k, v]) => [k, String(v)])) : JSON.stringify(data),
        signal: controller.signal,
      })
    }
    if (!res.ok) throw new RsvpError(`The reply service answered with an error (${res.status}).`)
  } catch (err) {
    if (err instanceof RsvpError) throw err
    if ((err as Error).name === 'AbortError') throw new RsvpError('The connection timed out.')
    throw new RsvpError('We could not reach the reply service. Please check your connection.')
  } finally {
    clearTimeout(timer)
  }
}

/** Plain-text reply, used by the WhatsApp / email fallback. */
export function replyText(p: RsvpPayload, w: WeddingConfig) {
  const names = `${w.couple.partnerOne.firstName} & ${w.couple.partnerTwo.firstName}`
  return [
    `RSVP · ${names}`,
    `Name: ${p.name}`,
    p.attending === 'yes' ? `Joyfully accepts — ${p.guests} ${p.guests === 1 ? 'guest' : 'guests'}` : 'Regretfully declines',
    p.contact ? `Contact: ${p.contact}` : '',
    p.message ? `Message: ${p.message}` : '',
  ]
    .filter(Boolean)
    .join('\n')
}
