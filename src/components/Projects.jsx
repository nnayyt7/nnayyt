import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import SpringText from './SpringText'
import SwayCard from './SwayCard'
import Cover from './Cover'
import ProjectModal from './ProjectModal'
import { ArrowUpRightIcon } from './Icons'
import { projects } from '../data/content'

export default function Projects() {
  const root = useRef(null)
  const [active, setActive] = useState(null)

  useLayoutEffect(() => {
    const reduced = prefersReducedMotion()
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('.pcard-wrap')
      gsap.from(cards, {
        opacity: 0,
        y: reduced ? 0 : 90,
        duration: 1.1,
        ease: 'expo.out',
        stagger: 0.1,
        scrollTrigger: { trigger: '.projects__grid', start: 'top 85%', once: true },
      })
      if (reduced) return
      // cover di dalam kartu bergerak lebih lambat dari kartunya
      gsap.utils.toArray('.pcard__cover').forEach((c) => {
        gsap.fromTo(
          c,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: 'none',
            scrollTrigger: { trigger: c.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.4 },
          },
        )
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="section projects" id="proyek" data-section ref={root} aria-labelledby="proyek-title">
      <div className="container">
        <div className="section-head">
          <div>
            <h2 className="h2" id="proyek-title">
              <SpringText text={projects.title.join(' ')} />
            </h2>
          </div>
          <p className="lead">{projects.intro}</p>
        </div>

        <div className="projects__grid">
          {projects.items.map((p, i) => (
            <div className="pcard-wrap" key={p.id}>
              <SwayCard
                as="button"
                type="button"
                className="pcard"
                data-cursor-label="Lihat"
                aria-haspopup="dialog"
                aria-label={`${p.title}, ${p.category}. Buka detail`}
                onClick={() => setActive(i)}
              >
                <div className="pcard__cover">
                  <Cover index={i} image={p.thumb} alt="" />
                </div>
                <div className="pcard__shade" />
                <div className="pcard__top">
                  <span className="tag tag--accent">
                    {p.badge}
                  </span>
                </div>
                <div className="pcard__body">
                  <span className="pcard__cat">{p.category}</span>
                  <span className="pcard__title" style={{ display: 'block' }}>
                    {p.title}
                  </span>
                  <span className="pcard__meta" style={{ display: 'block' }}>
                    {p.stack}
                  </span>
                </div>
              </SwayCard>
            </div>
          ))}
        </div>

        <div className="others">
          <p className="others__label">Proyek lainnya</p>
          <ul className="others__list">
            {projects.others.map((o) => (
              <li key={o.link}>
                <a className="others__item" href={o.link} target="_blank" rel="noreferrer">
                  <span className="others__title">{o.title}</span>
                  <span className="others__note">{o.note}</span>
                  <ArrowUpRightIcon />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {active !== null && (
        <ProjectModal project={projects.items[active]} index={active} onClose={() => setActive(null)} />
      )}
    </section>
  )
}
