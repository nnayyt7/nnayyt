import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import SplitReveal from './SplitReveal'
import TiltCard from './TiltCard'
import Cover from './Cover'
import GhostText from './GhostText'
import VerticalMarquee from './VerticalMarquee'
import ProjectModal from './ProjectModal'
import { ArrowUpRightIcon } from './Icons'
import { marquee, projects } from '../data/content'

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
      <GhostText text={projects.ghost} style={{ top: '4%', left: '-2%' }} />
      <VerticalMarquee items={marquee} direction={-1} />
      <div className="glow" style={{ top: '30%', left: '-25%', opacity: 0.35 }} aria-hidden="true" />

      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">01 / Proyek</p>
            <h2 className="h2" id="proyek-title">
              <SplitReveal text={projects.title[0]} />
              <br />
              <SplitReveal text={projects.title[1]} className="accent" delay={0.08} />
            </h2>
          </div>
          <p className="lead">{projects.intro}</p>
        </div>

        <div className="projects__grid">
          {projects.items.map((p, i) => (
            <div className="pcard-wrap" key={p.id}>
              <TiltCard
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
                  <span className="pcard__num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="tag tag--lime">
                    <span className="live-dot" style={{ background: 'var(--ink)', width: 6, height: 6 }} aria-hidden="true" />
                    &nbsp;{p.badge}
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
                <span className="vlabel" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')} / {p.category}
                </span>
              </TiltCard>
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
