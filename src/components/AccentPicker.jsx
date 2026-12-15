import { setAccent, useAccent } from '../lib/accent'
import { accents, hero } from '../data/content'

/** Mengganti warna tali sekaligus warna aksen seluruh situs. */
export default function AccentPicker() {
  const current = useAccent()
  return (
    <fieldset className="accents">
      <legend>{hero.accentLabel}</legend>
      {accents.map((a) => (
        <label key={a.id} className="accents__item" style={{ '--swatch': a.color }} title={a.label} data-cursor="hover">
          <input type="radio" name="aksen" checked={current.id === a.id} onChange={() => setAccent(a.id)} />
          <span className="sr-only">{a.label}</span>
        </label>
      ))}
    </fieldset>
  )
}
