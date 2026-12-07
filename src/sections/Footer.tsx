import { wedding } from '../config'
import { dateParts } from '../lib/date'
import { Monogram } from '../components/decor/Botanical'

const { couple, timezone, meta, locationLabel } = wedding
const d = dateParts(wedding.date, timezone, meta.locale)

export function Footer() {
  return (
    <footer className="on-dark bg-night py-16 text-center text-ivory/70">
      <div className="container-luxe flex flex-col items-center gap-5">
        <Monogram initials={couple.initials} light className="w-14 text-champagne" />
        <p className="font-display text-2xl text-ivory">
          {couple.partnerOne.firstName} <span className="serif-italic text-champagne">&amp;</span> {couple.partnerTwo.firstName}
        </p>
        <p className="eyebrow">
          {d.day} {d.month} {d.year} · {locationLabel}
        </p>
        {couple.hashtag && <p className="text-sm text-champagne">{couple.hashtag}</p>}
        <a href="#main" className="link-luxe mt-4 text-sm">
          Back to top
        </a>
      </div>
    </footer>
  )
}
