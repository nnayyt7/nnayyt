import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { onReady } from '../lib/ready'
import { scrollToTarget } from '../hooks/useLenis'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import { isTouchDevice } from '../hooks/useIsTouch'
import SpringText from './SpringText'
import MagneticButton from './MagneticButton'
import AccentPicker from './AccentPicker'
import Lanyard from './Lanyard'
import { ArrowIcon, ArrowUpRightIcon } from './Icons'
import { hero, person } from '../data/content'

export default function Hero() {
  const root = useRef(null)
  const slot = useRef(null)

  useLayoutEffect(() => {
    const reduced = prefersReducedMotion()
    let unsub = () => {}
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray('[data-hero-in]')
      gsap.set(items, { opacity: 0, y: reduced ? 0 : 22 })
      unsub = onReady(() =>
        ctx.add(() => gsap.to(items, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.07, delay: 0.5 })),
      )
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
      <div className="container hero__inner">
        <div className="hero__card">
          <div className="lanyard__slot" ref={slot} />
          <p className="hero__hint" data-hero-in>
            {isTouchDevice() ? hero.hint.touch : hero.hint.mouse}
          </p>
        </div>

        <div className="hero__intro">
          <h1 className="hero__name">
            <SpringText text={person.name} onLoad delay={0.25} />
          </h1>
          <p className="hero__role" data-hero-in>
            {hero.role}
          </p>
          <div className="hero__actions" data-hero-in>
            <MagneticButton className="btn btn--solid" href="#proyek" onClick={go('proyek')}>
              {hero.primaryCta} <ArrowIcon />
            </MagneticButton>
            <MagneticButton className="btn btn--outline" href="#kontak" onClick={go('kontak')}>
              {hero.secondaryCta} <ArrowUpRightIcon />
            </MagneticButton>
          </div>
        </div>

        <div className="hero__side">
          <dl className="hero__stats">
            {hero.stats.map((s) => (
              <div key={s.label} data-hero-in>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
          <div data-hero-in>
            <AccentPicker />
          </div>
        </div>
      </div>
      <Lanyard slot={slot} />
    </section>
  )
}
