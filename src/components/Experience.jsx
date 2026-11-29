import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import SplitReveal from './SplitReveal'
import GhostText from './GhostText'
import { PinIcon } from './Icons'
import { experience } from '../data/content'

export default function Experience() {
  const root = useRef(null)

  useLayoutEffect(() => {
    const reduced = prefersReducedMotion()
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.exp__row').forEach((row) => {
        gsap.from(row.children, {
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
      <GhostText text={experience.ghost} vertical style={{ right: '2%', top: '0%' }} shift={10} />
      <div className="glow" style={{ top: '10%', right: '-30%', opacity: 0.3 }} aria-hidden="true" />

      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">02 / Perjalanan</p>
            <h2 className="h2" id="exp-title">
              <SplitReveal text={experience.title[0]} />
              <br />
              <SplitReveal text={experience.title[1]} className="accent" delay={0.08} />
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
                <h3 className="exp__title">{e.title}</h3>
                <p className="exp__org">{e.org}</p>
                <p className="exp__note">{e.note}</p>
              </div>
              <div className="exp__side">
                <span className="tag tag--lime">{e.badge}</span>
                <span className="exp__loc">
                  <PinIcon /> {e.location}
                </span>
              </div>
            </li>
          ))}
        </ol>

        <dl className="highlights">
          {experience.highlights.map((h) => (
            <div className="highlight" key={h.label}>
              <dt className="highlight__label">{h.label}</dt>
              <dd className="highlight__value" data-value={h.value} style={{ margin: 0 }}>
                {h.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
