import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import SplitReveal from './SplitReveal'
import { awards } from '../data/content'

/** Daftar penghargaan bergaya "ledger": garis tumbuh dari kiri, baris naik. */
export default function Awards() {
  const root = useRef(null)

  useLayoutEffect(() => {
    const reduced = prefersReducedMotion()
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.award').forEach((row) => {
        const st = { trigger: row, start: 'top 90%', once: true }
        gsap.from(row.querySelector('.award__line'), {
          scaleX: reduced ? 1 : 0,
          duration: 1.2,
          ease: 'expo.out',
          scrollTrigger: st,
        })
        gsap.from(row.querySelectorAll(':scope > :not(.award__line)'), {
          opacity: 0,
          y: reduced ? 0 : 22,
          duration: 0.9,
          stagger: 0.06,
          ease: 'power3.out',
          scrollTrigger: st,
        })
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="section awards" id="penghargaan" data-section ref={root} aria-labelledby="awards-title">
      <div className="container awards__inner">
        <div className="awards__head">
          <p className="eyebrow">03 / Prestasi</p>
          <h2 className="h2" id="awards-title">
            <SplitReveal text={awards.title[0]} />
          </h2>
          <p className="lead" style={{ marginTop: '1rem' }}>
            {awards.items.length} hasil lomba, dari tingkat kabupaten sampai nasional.
          </p>
        </div>
        <ol>
          {awards.items.map((a) => (
            <li className="award" key={a.name}>
              <span className="award__year">{a.year}</span>
              <span className="award__name">{a.name}</span>
              <span className="award__meta">
                <span className="tag tag--lime">{a.rank}</span>
                <span className="tag">{a.level}</span>
              </span>
              <span className="award__line" aria-hidden="true" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
