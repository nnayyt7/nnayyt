import { useRef } from 'react'
import { StarIcon } from './Icons'
import { useTickerMarquee } from '../lib/marquee'
import { marquee, marqueeAlt } from '../data/content'

function Ribbon({ items, variant, direction, label }) {
  const track = useRef(null)
  useTickerMarquee(track, { axis: 'x', direction, base: 0.7, boost: 0.3 })
  const group = (hidden) => (
    <div className="ribbon__group" aria-hidden={hidden || undefined}>
      {[...items, ...items].map((t, i) => (
        <span className="ribbon__item" key={i}>
          {t}
          <StarIcon />
        </span>
      ))}
    </div>
  )
  return (
    <div className={`ribbon ribbon--${variant}`}>
      <p className="sr-only">{label}</p>
      <div className="ribbon__track" ref={track} aria-hidden="true">
        {group(false)}
        {group(true)}
      </div>
    </div>
  )
}

export default function Marquee() {
  return (
    <section className="marquee" aria-label="Bidang dan skill">
      <Ribbon items={marquee} variant="lime" direction={1} label={marquee.join(', ')} />
      <Ribbon items={marqueeAlt} variant="orange" direction={-1} label={marqueeAlt.join(', ')} />
    </section>
  )
}
