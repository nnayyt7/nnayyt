import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import SpringText from './SpringText'
import StringLine from './StringLine'
import { awards } from '../data/content'

/** Daftar penghargaan; tiap baris digarisi senar yang bisa dipetik. */
export default function Awards() {
  const root = useRef(null)

  useLayoutEffect(() => {
    const reduced = prefersReducedMotion()
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.award').forEach((row) => {
        const st = { trigger: row, start: 'top 90%', once: true }
        gsap.from(row.querySelectorAll(':scope > :not(.string)'), {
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
          <h2 className="h2" id="awards-title">
            <SpringText text={awards.title[0]} />
          </h2>
          <p className="lead">
            {awards.items.length} hasil lomba, dari tingkat kabupaten sampai nasional.
          </p>
        </div>
        <ol>
          {awards.items.map((a) => (
            <li className="award" key={a.name}>
              <span className="award__year">{a.year}</span>
              <SpringText className="award__name" text={a.name} />
              <span className="award__meta">
                <span className="tag tag--accent">{a.rank}</span>
                <span className="tag">{a.level}</span>
              </span>
              <StringLine />
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
