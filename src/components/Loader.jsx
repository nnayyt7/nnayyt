import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'
import { markReady } from '../lib/ready'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import { person, site } from '../data/content'

/** Intro singkat (maks ~1.5 dtk): hitung 0-100, lalu panel naik dan hero masuk. */
export default function Loader() {
  const [done, setDone] = useState(false)
  const root = useRef(null)
  const count = useRef(null)
  const bar = useRef(null)

  useLayoutEffect(() => {
    const html = document.documentElement
    html.classList.add('is-loading')
    window.scrollTo(0, 0)
    const finish = () => {
      html.classList.remove('is-loading')
      setDone(true)
    }
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        gsap.to(root.current, { opacity: 0, duration: 0.4, delay: 0.2, onStart: markReady, onComplete: finish })
        return
      }
      const n = { v: 0 }
      gsap
        .timeline({ onComplete: finish })
        .to(n, {
          v: 100,
          duration: 0.9,
          ease: 'power2.inOut',
          onUpdate: () => {
            count.current.textContent = String(Math.round(n.v)).padStart(3, '0')
          },
        })
        .to(bar.current, { scaleX: 1, duration: 0.9, ease: 'power2.inOut' }, 0)
        .add(markReady, '+=0.05')
        .to(root.current, { yPercent: -100, duration: 0.6, ease: 'expo.inOut' }, '<')
    })
    return () => {
      ctx.revert()
      html.classList.remove('is-loading')
    }
  }, [])

  if (done) return null
  return (
    <div className="loader" ref={root} aria-hidden="true">
      <div className="loader__count" ref={count}>
        000
      </div>
      <div className="loader__bar" ref={bar} />
      <div className="loader__meta">
        <span>{person.name}</span>
        <span>Portfolio {site.year}</span>
      </div>
    </div>
  )
}
