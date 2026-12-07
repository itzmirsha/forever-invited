import { Check, Loader2, Mail, MessageCircle, RotateCcw } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useId, useState, type FormEvent } from 'react'
import { wedding } from '../config'
import { useInvitation } from '../context/InvitationContext'
import { mediumDate } from '../lib/date'
import { EASE } from '../lib/motion'
import { isIslamic } from '../lib/motif'
import { isConnected, replyText, submitRsvp, RsvpError, type RsvpPayload } from '../lib/rsvp'
import { whatsappToUrl } from '../lib/share'
import { EightStar } from '../components/decor/IslamicDecor'
import { Reveal } from '../components/motion/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent'; attending: boolean } | { kind: 'error'; message: string } | { kind: 'manual' }

const { rsvp } = wedding
const connected = isConnected(wedding)
/** Not connected to a form service, but there is a WhatsApp number: the reply goes there. */
const viaWhatsApp = !connected && Boolean(rsvp.contact?.phone)

function ContactLinks({ payload }: { payload: RsvpPayload }) {
  const c = rsvp.contact
  if (!c) return null
  const text = replyText(payload, wedding)
  return (
    <div className="mt-6 flex flex-wrap justify-center gap-4">
      {c.phone && (
        <a className="btn-luxe btn-solid" href={whatsappToUrl(c.phone, text)} target="_blank" rel="noopener noreferrer">
          <MessageCircle className="size-4" strokeWidth={1.5} aria-hidden="true" />
          Send on WhatsApp
        </a>
      )}
      {c.email && (
        <a
          className="btn-luxe"
          href={`mailto:${c.email}?subject=${encodeURIComponent(`RSVP · ${payload.name}`)}&body=${encodeURIComponent(text)}`}
        >
          <Mail className="size-4" strokeWidth={1.5} aria-hidden="true" />
          Send by email
        </a>
      )}
    </div>
  )
}

/** Reply card. Success is shown only when the configured service confirms the reply. */
export function Rsvp() {
  const { guestName } = useInvitation()
  const uid = useId()
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [errors, setErrors] = useState<Partial<Record<'name' | 'attending', string>>>({})
  const [payload, setPayload] = useState<RsvpPayload>({ name: guestName ?? '', contact: '', attending: 'yes', guests: 1, message: '' })
  const [chosen, setChosen] = useState(false)

  if (!rsvp.enabled) return null
  const set = <K extends keyof RsvpPayload>(k: K, v: RsvpPayload[K]) => setPayload((p) => ({ ...p, [k]: v }))
  const field = (k: string) => `${uid}-${k}`

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const next: typeof errors = {}
    if (payload.name.trim().length < 2) next.name = 'Please tell us your name.'
    if (!chosen) next.attending = 'Please let us know if you can join.'
    setErrors(next)
    if (Object.keys(next).length) {
      document.getElementById(field(next.name ? 'name' : 'yes'))?.focus()
      return
    }
    if (!connected) {
      // Open WhatsApp with the reply written out (still inside the tap, so it isn't blocked).
      // Nothing is claimed as sent: the guest presses send in WhatsApp.
      if (viaWhatsApp) window.open(whatsappToUrl(rsvp.contact!.phone!, replyText(payload, wedding)), '_blank', 'noopener,noreferrer')
      setStatus({ kind: 'manual' })
      return
    }
    setStatus({ kind: 'sending' })
    try {
      await submitRsvp({ ...payload, name: payload.name.trim(), message: payload.message.trim() }, wedding)
      setStatus({ kind: 'sent', attending: payload.attending === 'yes' })
    } catch (err) {
      setStatus({ kind: 'error', message: err instanceof RsvpError ? err.message : 'Something went wrong.' })
    }
  }

  const sending = status.kind === 'sending'

  return (
    <section id="rsvp" aria-labelledby="rsvp-title" className="relative overflow-hidden py-28 md:py-44">
      <div className="container-luxe">
        <SectionHeading
          id="rsvp-title"
          eyebrow="Kindly reply"
          title="Will you join us?"
          intro={rsvp.deadline ? `We would be grateful for your reply by ${mediumDate(rsvp.deadline, wedding.timezone, wedding.meta.locale)}.` : undefined}
          align="center"
        />

        <Reveal y={40} className="relative mx-auto mt-16 max-w-xl border border-gold/60 bg-ivory p-7 shadow-[0_40px_80px_-50px_rgba(40,30,10,.45)] outline outline-1 -outline-offset-[8px] outline-gold/30 sm:p-12 md:mt-20">
          {isIslamic && <EightStar className="absolute -top-5 left-1/2 size-10 -translate-x-1/2 rounded-full bg-ivory p-1 text-gold" />}
          <AnimatePresence mode="wait" initial={false}>
            {status.kind === 'sent' ? (
              <motion.div key="sent" role="status" className="py-8 text-center" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
                <span className="mx-auto grid size-16 place-items-center rounded-full border border-gold text-gold-deep">
                  <Check className="size-6" strokeWidth={1.25} aria-hidden="true" />
                </span>
                <h3 className="font-display mt-6 text-4xl text-ink">{status.attending ? 'See you there' : 'You will be missed'}</h3>
                <p className="body-copy mx-auto mt-4 max-w-sm">
                  Your reply has been received. {status.attending ? 'We can’t wait to celebrate with you.' : 'Thank you for letting us know — we will keep you in our hearts on the day.'}
                </p>
              </motion.div>
            ) : status.kind === 'manual' ? (
              <motion.div key="manual" role="status" className="py-4 text-center" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
                <h3 className="font-display text-3xl text-ink">One last step</h3>
                {viaWhatsApp ? (
                  <p className="body-copy mx-auto mt-4 max-w-sm">
                    WhatsApp has opened with your reply written out — press <strong>send</strong> there to reach {rsvp.contact?.label ?? 'the family'}. If it didn’t open, tap below:
                  </p>
                ) : (
                  <p className="body-copy mx-auto mt-4 max-w-sm">
                    Online replies aren’t connected, so your reply has <strong>not</strong> been sent yet. Send it to {rsvp.contact?.label ?? 'the family'} with one tap:
                  </p>
                )}
                <ContactLinks payload={payload} />
                {!rsvp.contact && <p className="body-copy mt-4">Please reply to the person who shared this invitation with you.</p>}
                <button type="button" className="link-luxe mt-8 text-sm" onClick={() => setStatus({ kind: 'idle' })}>
                  Edit my reply
                </button>
              </motion.div>
            ) : (
              <motion.form key="form" noValidate onSubmit={onSubmit} className="grid gap-7" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} aria-busy={sending}>
                <div>
                  <label htmlFor={field('name')} className="eyebrow text-gold-deep">Your name</label>
                  <input
                    id={field('name')}
                    className="field mt-2"
                    autoComplete="name"
                    value={payload.name}
                    maxLength={80}
                    onChange={(e) => set('name', e.target.value)}
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? field('name-err') : undefined}
                    disabled={sending}
                  />
                  {errors.name && <p id={field('name-err')} className="mt-2 text-sm text-wax">{errors.name}</p>}
                </div>

                <fieldset aria-describedby={errors.attending ? field('att-err') : undefined}>
                  <legend className="eyebrow text-gold-deep">Will you attend?</legend>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {(['yes', 'no'] as const).map((v) => (
                      <label key={v} htmlFor={field(v)} className={`flex cursor-pointer items-center justify-center border px-4 py-4 text-center text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold-deep ${chosen && payload.attending === v ? 'border-gold-deep bg-gold/10 text-ink' : 'border-gold/40 text-ink-soft hover:border-gold'}`}>
                        <input id={field(v)} type="radio" name="attending" value={v} className="sr-only" checked={chosen && payload.attending === v} onChange={() => { set('attending', v); setChosen(true) }} disabled={sending} />
                        <span className="serif-italic text-lg">{v === 'yes' ? 'Joyfully accepts' : 'Regretfully declines'}</span>
                      </label>
                    ))}
                  </div>
                  {errors.attending && <p id={field('att-err')} className="mt-2 text-sm text-wax">{errors.attending}</p>}
                </fieldset>

                {payload.attending === 'yes' && chosen && (
                  <div>
                    <label htmlFor={field('guests')} className="eyebrow text-gold-deep">Number of guests, including you</label>
                    <select id={field('guests')} className="field mt-2" value={payload.guests} onChange={(e) => set('guests', Number(e.target.value))} disabled={sending}>
                      {Array.from({ length: rsvp.maxGuests }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label htmlFor={field('contact')} className="eyebrow text-gold-deep">Phone or email <span className="normal-case tracking-normal text-ink-soft">(optional)</span></label>
                  <input id={field('contact')} className="field mt-2" autoComplete="tel" value={payload.contact} maxLength={80} onChange={(e) => set('contact', e.target.value)} disabled={sending} />
                </div>

                <div>
                  <label htmlFor={field('message')} className="eyebrow text-gold-deep">A note for the couple <span className="normal-case tracking-normal text-ink-soft">(optional)</span></label>
                  <textarea id={field('message')} className="field mt-2 min-h-24 resize-y" value={payload.message} maxLength={500} onChange={(e) => set('message', e.target.value)} disabled={sending} />
                </div>

                {status.kind === 'error' && (
                  <div role="alert" className="border border-wax/40 bg-wax/5 p-4 text-sm text-ink">
                    <p><strong>Your reply was not sent.</strong> {status.message}</p>
                    {rsvp.contact && <p className="mt-2">You can try again, or send it directly:</p>}
                    <ContactLinks payload={payload} />
                  </div>
                )}

                <button type="submit" className="btn-luxe btn-solid justify-center" disabled={sending}>
                  {sending ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : status.kind === 'error' ? (
                    <RotateCcw className="size-4" aria-hidden="true" />
                  ) : viaWhatsApp ? (
                    <MessageCircle className="size-4" strokeWidth={1.5} aria-hidden="true" />
                  ) : null}
                  {sending ? 'Sending…' : status.kind === 'error' ? 'Try again' : connected ? 'Send reply' : viaWhatsApp ? 'Reply on WhatsApp' : 'Prepare my reply'}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  )
}
