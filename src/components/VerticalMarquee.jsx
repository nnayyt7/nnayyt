import { useRef } from 'react'
import { StarIcon } from './Icons'
import { useTickerMarquee } from '../lib/marquee'

/** Kolom teks berjalan vertikal; kecepatan & arah ikut scroll. Dekoratif. */
export default function VerticalMarquee({ items, direction = 1, className = '' }) {
  const track = useRef(null)
  useTickerMarquee(track, { axis: 'y', direction, base: 0.45, boost: 0.25 })
  const group = (
    <div className="vmarquee__group">
      {[...items, ...items].map((t, i) => (
        <span className="vmarquee__item" key={i}>
          {t}
          <StarIcon />
        </span>
      ))}
    </div>
  )
  return (
    <div className={`vmarquee ${className}`} aria-hidden="true">
      <div className="vmarquee__track" ref={track}>
        {group}
        {group}
      </div>
    </div>
  )
}
