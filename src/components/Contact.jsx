import { lazy, Suspense, useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import SplitReveal from './SplitReveal'
import MagneticButton from './MagneticButton'
import GhostText from './GhostText'
import { MailIcon, WhatsAppIcon, socialIcon } from './Icons'
import { contact, person } from '../data/content'

const MiniScene = lazy(() => import('../three/MiniScene'))

export default function Contact({ webgl }) {
  const root = useRef(null)

  useLayoutEffect(() => {
    const reduced = prefersReducedMotion()
    const ctx = gsap.context(() => {
      gsap.from('.contact__block', {
        y: reduced ? 0 : 120,
        opacity: reduced ? 0 : 1,
        scale: reduced ? 1 : 0.94,
        duration: 1.3,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.contact__block', start: 'top 92%', once: true },
      })
      gsap.from('[data-contact-in]', {
        y: reduced ? 0 : 30,
        opacity: 0,
        duration: 1,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.contact__block', start: 'top 70%', once: true },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="contact" id="kontak" data-section ref={root} aria-labelledby="kontak-title">
      <div className="container">
        <div className="contact__block">
          <GhostText text={contact.ghost} ink shift={10} />
          <div>
            <p className="contact__eyebrow" data-contact-in>
              <span className="live-dot" aria-hidden="true" /> {person.status}
            </p>
            <h2 className="contact__title" id="kontak-title">
              <SplitReveal text={contact.heading[0]} />
              <br />
              <SplitReveal text={contact.heading[1]} delay={0.1} />
            </h2>
            <p className="contact__sub" data-contact-in>
              {contact.sub}
            </p>
            <div data-contact-in>
              <MagneticButton className="contact__email" href={`mailto:${contact.email}`} strength={0.2}>
                <MailIcon /> {contact.email}
              </MagneticButton>
            </div>
            <div className="contact__actions" data-contact-in>
              {contact.whatsapp && (
                <MagneticButton className="btn btn--ink" href={contact.whatsapp.url} target="_blank" rel="noreferrer">
                  {contact.whatsapp.label} <WhatsAppIcon />
                </MagneticButton>
              )}
              {contact.socials
                .filter((s) => s.url)
                .map((s) => {
                  const Icon = socialIcon(s.label)
                  return (
                    <a key={s.label} className="btn btn--ink-outline" href={s.url} target="_blank" rel="noreferrer">
                      <Icon /> {s.label}
                    </a>
                  )
                })}
            </div>
          </div>
          <div className="contact__visual" aria-hidden="true">
            {webgl && (
              <Suspense fallback={null}>
                <MiniScene />
              </Suspense>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
