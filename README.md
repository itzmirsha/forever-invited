# Wedding Invitation

A cinematic, mobile-first wedding invitation site. Every name, date, event, photo, colour and line of wording lives in one typed config file, so the same codebase can produce any number of invitations.

Private details (names, date, venue, RSVP WhatsApp number) are **not** in the code: they live in `.env`, which is git-ignored. Copy `.env.example` to `.env` and fill it in before running or building.

## Commands

```bash
npm install
npm run dev        # local preview at http://localhost:5173
npm run build      # typecheck + production build into dist/
npm run preview    # serve the built site
npm run typecheck
```

### Two designs

| Design | Config | Commands | Output |
| --- | --- | --- | --- |
| **Emerald**: wax-sealed envelope, emerald & gold, geometric stars, lanterns | `src/weddings/emerald.ts` | `npm run dev` · `npm run build` | `dist/` |
| **Ivory Veil**: full-screen lace arch behind sheer curtains, tied with a satin bow the guest unties | `src/weddings/ivory-veil.ts` | `npm run dev:veil` · `npm run build:veil` · `npm run preview:veil` | `dist-veil/` |

Both designs share the same private details from `.env` and the wording in `emerald.ts`. It only changes the look: `theme.motif: 'lace'` and `theme.opening: 'veil'`.

To build a different wedding, set `VITE_WEDDING` (in `.env` or inline):

```bash
VITE_WEDDING=meera-aarav npm run build
```

## Making a new invitation

1. Copy `src/weddings/emerald.ts` (Islamic motif) or `src/weddings/meera-aarav.ts` (botanical motif) to a new file.
2. Change the values. The file's types (`src/config/types.ts`) document every field.
3. Register it in `src/weddings/index.ts` and set `VITE_WEDDING` to its `id`.

Weekdays, the countdown, calendar files, the share preview image, the favicon and the SEO tags are all generated from the config — never type a weekday by hand.

### What appears depends on the config

| Section | Shown when |
| --- | --- |
| Envelope | Always on first open. Links with `#section` or `?skip` open straight to the content. |
| Formal invitation card | `invitation.letter` is set |
| Bismillah / blessing | `invitation.blessing` is set |
| Couple story | `story` is set |
| Gallery | `gallery.images` has photos |
| RSVP | `rsvp.enabled: true` |
| Music button | `music.enabled: true` (never autoplays; plays only after a tap) |

Event `style` selects the visual treatment: `nikah`, `ceremony`, `mehendi`, `haldi`, `reception` or `custom`.
`theme.motif` selects the ornament family: `islamic`, `lace` or `botanical`. `theme.opening` selects the opening: `envelope` (default) or `veil`.

### Personal links

Add `?to=Name` to greet a guest by name on the envelope, e.g. `https://example.com/?to=The%20Rahman%20Family`.

## RSVP

RSVP never reports success unless a real service confirms the reply.

- `provider: { type: 'none' }` — the form prepares the reply and lets the guest send it by WhatsApp or email to `rsvp.contact`.
- `provider: { type: 'endpoint', url }` — POSTs JSON (or form data with `encoding: 'form'`) to Formspree, Getform, a Google Apps Script web app, or your own API.
- `provider: { type: 'emailjs', serviceId, templateId, publicKey }` — sends through EmailJS.

You can also keep the endpoint out of git with `VITE_RSVP_ENDPOINT` in `.env`.

## Map

`venue.mapQuery` (e.g. `"Town Hall, Springfield"`) drives the embedded map and the directions link. Without it, `venue.coordinates` are used. On phones the map loads only when tapped, to save data.

## Deploying

`dist/` is a static site — host it on Netlify, Vercel, GitHub Pages or any static host. Set `meta.siteUrl` to the final URL so WhatsApp and other apps show the preview image.
