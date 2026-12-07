/** The invitation link without personalisation, so a forwarded link greets the next guest correctly. */
export function invitationLink() {
  const url = new URL(window.location.href)
  url.searchParams.delete('to')
  url.searchParams.delete('guest')
  url.searchParams.delete('skip')
  url.hash = ''
  return url.toString()
}

export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'failed'

export async function shareInvitation(title: string, text: string): Promise<ShareResult> {
  const url = invitationLink()
  if (navigator.share) {
    try {
      await navigator.share({ title, text, url })
      return 'shared'
    } catch (err) {
      if ((err as DOMException)?.name === 'AbortError') return 'cancelled'
    }
  }
  return (await copyText(url)) ? 'copied' : 'failed'
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      return ok
    } catch {
      return false
    }
  }
}

export function whatsappShareUrl(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(`${text} ${invitationLink()}`)}`
}

/** wa.me wants digits only, including the country code. */
export function whatsappToUrl(phone: string, text: string) {
  return `https://wa.me/${phone.replace(/[^\d]/g, '')}?text=${encodeURIComponent(text)}`
}
