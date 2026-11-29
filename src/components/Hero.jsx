import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { onReady } from '../lib/ready'
import { mouse } from '../hooks/useMouse'
import { scrollToTarget } from '../hooks/useLenis'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import { isTouchDevice } from '../hooks/useIsTouch'
import SplitReveal from './SplitReveal'
import MagneticButton from './MagneticButton'
import TiltCard from './TiltCard'
import ScrollHint from './ScrollHint'
import { ArrowIcon, ArrowUpRightIcon, CapIcon } from './Icons'
import { hero, person } from '../data/content'

export default function Hero() {
  const root = useRef(null)
  const visual = useRef(null)
  const floatCard = useRef(null)
  const badge = useRef(null)

  useLayoutEffect(() => {
    const reduced = prefersReducedMotion()
    let unsub = () => {}
    const ctx = gsap.context(() => {
      const fadeIns = gsap.utils.toArray('[data-hero-in]')
      gsap.set(fadeIns, { opacity: 0, y: reduced ? 0 : 28 })
      gsap.set(visual.current, { opacity: 0, y: reduced ? 0 : 60, scale: reduced ? 1 : 0.94 })

      unsub = onReady(() =>
        ctx.add(() => {
          gsap.to(fadeIns, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.08, delay: 0.35 })
          gsap.to(visual.current, { opacity: 1, y: 0, scale: 1, duration: 1.2, ease: 'expo.out', delay: 0.15 })
        }),
      )

      if (reduced) return

      // Parallax berlapis saat scroll: teks lebih cepat, visual lebih lambat
      const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.5 }
      gsap.to('.hero__text', { yPercent: -14, ease: 'none', scrollTrigger: st })
      gsap.to('.hero__visual-wrap', { yPercent: -6, ease: 'none', scrollTrigger: st })
      gsap.to('.hero__photo img', { yPercent: 8, ease: 'none', scrollTrigger: st })
      gsap.to('.hero__grid', { yPercent: 18, ease: 'none', scrollTrigger: st })

      // Kartu kecil melayang pelan
      gsap.to(floatCard.current, { yPercent: -10, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 })
      gsap.to(badge.current, { yPercent: 14, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 })

      // Mouse parallax (lerp lewat quickTo, dibaca dari ticker)
      if (!isTouchDevice()) {
        const layers = [
          [visual.current, 14, 3],
          [floatCard.current.parentElement, 28, 0],
          [badge.current.parentElement, -22, 0],
        ].map(([el, depth, rot]) => ({
          x: gsap.quickTo(el, 'x', { duration: 1.1, ease: 'power3.out' }),
          y: gsap.quickTo(el, 'y', { duration: 1.1, ease: 'power3.out' }),
          r: rot ? gsap.quickTo(el, 'rotation', { duration: 1.2, ease: 'power3.out' }) : null,
          depth,
          rot,
        }))
        const tick = () => {
          layers.forEach((l) => {
            l.x(mouse.nx * l.depth)
            l.y(mouse.ny * l.depth * 0.6)
            if (l.r) l.r(mouse.nx * l.rot)
          })
        }
        gsap.ticker.add(tick)
        return () => gsap.ticker.remove(tick)
      }
    }, root)
    return () => {
      unsub()
      ctx.revert()
    }
  }, [])

  const go = (id) => (e) => {
    e.preventDefault()
    scrollToTarget(`#${id}`)
  }

  return (
    <section className="hero" id="hero" data-section ref={root} aria-label="Perkenalan">
      <div className="hero__grid" aria-hidden="true" />
      <div className="glow" style={{ top: '-18%', right: '-12%' }} aria-hidden="true" />
      <div className="glow" style={{ bottom: '-30%', left: '-20%', opacity: 0.3 }} aria-hidden="true" />

      <div className="container hero__inner">
        <div className="hero__text">
          <span className="pill" data-hero-in>
            <span className="live-dot" aria-hidden="true" /> {person.status}
          </span>

          <h1 className="hero__title">
            <span className="sr-only">
              {person.name}, {person.profession}
            </span>
            {hero.lines.map((l, i) => (
              <SplitReveal
                key={i}
                aria-hidden="true"
                className={`hero__line ${l.accent ? 'hero__line--accent' : ''} ${l.outline ? 'hero__line--outline' : ''}`}
                text={l.text}
                onLoad
                delay={0.1 + i * 0.12}
              />
            ))}
          </h1>

          <p className="hero__sub" data-hero-in>
            {person.tagline} {hero.sub}
          </p>

          <div className="hero__actions" data-hero-in>
            <MagneticButton className="btn btn--solid" href="#proyek" onClick={go('proyek')}>
              {hero.primaryCta} <ArrowIcon />
            </MagneticButton>
            <MagneticButton className="btn btn--outline" href="#kontak" onClick={go('kontak')}>
              {hero.secondaryCta} <ArrowUpRightIcon />
            </MagneticButton>
          </div>

          <dl className="hero__stats">
            {hero.stats.map((s) => (
              <div key={s.label} data-hero-in>
                <dt className="sr-only">{s.label}</dt>
                <dd style={{ margin: 0 }}>
                  <div className="stat__value">{s.value}</div>
                  <div className="stat__label" aria-hidden="true">
                    {s.label}
                  </div>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="hero__visual-wrap">
          <div className="hero__visual" ref={visual}>
            <TiltCard className="hero__photo" max={6}>
              <img
                src={hero.photo.src}
                width={hero.photo.width}
                height={hero.photo.height}
                alt={hero.photo.alt}
                fetchpriority="high"
                decoding="async"
              />
              <div className="hero__photo-caption">
                <div>
                  <strong>{person.name}</strong>
                  <span style={{ color: 'var(--muted)' }}>{person.role}</span>
                </div>
              </div>
            </TiltCard>

            <div className="hero__float-wrap">
              <div className="hero__float" ref={floatCard}>
                <span className="hero__float-icon">
                  <CapIcon />
                </span>
                <span>{hero.floatingCard.title}</span>
                <strong>{hero.floatingCard.value}</strong>
              </div>
            </div>
            <div className="hero__badge-wrap">
              <span className="pill hero__badge-float" ref={badge}>
                {person.location}
              </span>
            </div>
          </div>
        </div>
      </div>

      <ScrollHint />
    </section>
  )
}
