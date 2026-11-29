import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import SplitReveal from './SplitReveal'
import GhostText from './GhostText'
import { skills } from '../data/content'

export default function Skills() {
  const root = useRef(null)

  useLayoutEffect(() => {
    const reduced = prefersReducedMotion()
    const ctx = gsap.context(() => {
      const fills = gsap.utils.toArray('.bar__fill')
      fills.forEach((f) => gsap.set(f, { scaleX: reduced ? Number(f.dataset.level) / 100 : 0 }))
      if (reduced) return
      gsap.to(fills, {
        scaleX: (i, el) => Number(el.dataset.level) / 100,
        duration: 1.4,
        ease: 'expo.out',
        stagger: 0.09,
        scrollTrigger: { trigger: '.skills__bars', start: 'top 80%', once: true },
      })
      gsap.from('.bar__head', {
        opacity: 0,
        y: 18,
        duration: 0.9,
        stagger: 0.07,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.skills__bars', start: 'top 82%', once: true },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="section" id="skill" data-section ref={root} aria-labelledby="skill-title">
      <div className="glow" style={{ top: '20%', left: '-10%' }} aria-hidden="true" />
      <div className="container">
        <div className="skills__inner">
          {/* Panggung untuk objek 3D utama yang singgah di section ini */}
          <div className="skills__stage" aria-hidden="true">
            <GhostText text={skills.ghost} vertical style={{ top: '-10%', left: '6%' }} shift={14} />
            <span className="skills__stage-caption">Objek 3D, ikuti scroll</span>
          </div>

          <div>
            <p className="eyebrow">04 / Kemampuan</p>
            <h2 className="h2" id="skill-title">
              <SplitReveal text={skills.title[0]} />{' '}
              <SplitReveal text={skills.title[1]} className="accent" delay={0.08} />
            </h2>
            <p className="lead" style={{ margin: '1.2rem 0 2rem', maxWidth: '46ch' }}>
              {skills.intro}
            </p>

            <ul className="skills__bars">
              {skills.items.map((s) => (
                <li className="bar" key={s.name}>
                  <div className="bar__head">
                    <span className="bar__name">{s.name}</span>
                    <span className="bar__proof">{s.proof}</span>
                  </div>
                  <div className="bar__track" aria-hidden="true">
                    <div className="bar__fill" data-level={s.level} />
                  </div>
                </li>
              ))}
            </ul>

            <div className="skills__extra">
              <div>
                <h3>Minat</h3>
                <ul className="chips">
                  {skills.interests.map((t) => (
                    <li className="tag" key={t}>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Soft skill</h3>
                <ul className="chips">
                  {skills.softSkills.map((t) => (
                    <li className="tag" key={t}>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
