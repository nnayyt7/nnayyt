/**
 * Cover generatif untuk proyek tanpa foto: grid, orb lime, dan bentuk garis.
 * Variasi ditentukan dari index sehingga tiap kartu berbeda.
 */
const layouts = [
  { orb: { left: '-20%', top: '-10%' }, shapes: [{ w: 120, h: 120, l: '52%', t: '16%', r: 45, br: 0 }] },
  { orb: { right: '-30%', top: '10%' }, shapes: [{ w: 150, h: 150, l: '14%', t: '20%', r: 0, br: '50%' }] },
  { orb: { left: '10%', top: '-25%' }, shapes: [{ w: 90, h: 180, l: '58%', t: '12%', r: 12, br: 40 }] },
  {
    orb: { left: '-10%', top: '20%' },
    shapes: [
      { w: 100, h: 100, l: '20%', t: '14%', r: 0, br: 18 },
      { w: 100, h: 100, l: '38%', t: '24%', r: 0, br: 18 },
    ],
  },
]

export default function Cover({ index = 0, image, alt = '', width = 600, height = 1290, position = 'top' }) {
  if (image) {
    return (
      <div className="cover">
        <img src={image} alt={alt} loading="lazy" decoding="async" width={width} height={height} style={{ objectPosition: position }} />
      </div>
    )
  }
  const l = layouts[index % layouts.length]
  return (
    <div className="cover" aria-hidden="true">
      <div className="cover__grid" />
      <div className="cover__orb" style={l.orb} />
      {l.shapes.map((s, i) => (
        <div
          key={i}
          className="cover__shape"
          style={{
            width: s.w,
            height: s.h,
            left: s.l,
            top: s.t,
            borderRadius: s.br,
            transform: `rotate(${s.r}deg)`,
          }}
        />
      ))}
      <div className="cover__num">{String(index + 1).padStart(2, '0')}</div>
    </div>
  )
}
