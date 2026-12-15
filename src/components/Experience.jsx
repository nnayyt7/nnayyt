import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import SpringText from './SpringText'
import StringLine from './StringLine'
import SwayCard from './SwayCard'
import { PinIcon } from './Icons'
import { experience } from '../data/content'

export default function Experience() {
  const root = useRef(null)

  useLayoutEffect(() => {
    const reduced = prefersReducedMotion()
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.exp__row').forEach((row) => {
        gsap.from(row.querySelectorAll(':scope > :not(.string)'), {
          opacity: 0,
          y: reduced ? 0 : 40,
          duration: 1,
          ease: 'power3.out',
          stagger: 0.08,
          scrollTrigger: { trigger: row, start: 'top 88%', once: true },
        })
      })

      // Angka highlight menghitung naik
      gsap.utils.toArray('.highlight__value').forEach((el) => {
        const raw = el.dataset.value
        const m = raw.match(/^(\d+)(.*)$/)
        if (!m || reduced) return
        const n = { v: 0 }
        const target = parseInt(m[1], 10)
        el.textContent = `0${m[2]}`
        gsap.to(n, {
          v: target,
          duration: 1.6,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onUpdate: () => (el.textContent = `${Math.round(n.v)}${m[2]}`),
        })
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="section" id="pengalaman" data-section ref={root} aria-labelledby="exp-title">
      <div className="container">
        <div className="section-head">
          <div>
            <h2 className="h2" id="exp-title">
              <SpringText text={experience.title.join(' ')} />
            </h2>
          </div>
        </div>

        <ol className="exp__list">
          {experience.items.map((e) => (
            <li className="exp__row" key={e.title + e.org}>
              <div className="exp__date">
                {e.start}
                <small>sampai {e.end}</small>
              </div>
              <div>
                <SpringText as="h3" className="exp__title" text={e.title} />
                <p className="exp__org">{e.org}</p>
                <p className="exp__note">{e.note}</p>
              </div>
              <div className="exp__side">
                <span className="tag tag--accent">{e.badge}</span>
                <span className="exp__loc">
                  <PinIcon /> {e.location}
                </span>
              </div>
              <StringLine />
            </li>
          ))}
        </ol>

        <dl className="highlights">
          {experience.highlights.map((h) => (
            <div className="highlight" key={h.label}>
              <SwayCard className="highlight__card">
                <dt className="highlight__label">{h.label}</dt>
                <dd className="highlight__value" data-value={h.value}>
                  {h.value}
                </dd>
              </SwayCard>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
