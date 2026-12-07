/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WEDDING?: string
  /** Optional RSVP endpoint used when the config's provider is `{ type: 'none' }`. */
  readonly VITE_RSVP_ENDPOINT?: string
  /** Optional WhatsApp number (with country code) that receives RSVP replies. */
  readonly VITE_RSVP_WHATSAPP?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
