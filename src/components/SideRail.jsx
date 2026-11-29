import { useLayoutEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import { person, sectionLabels, site } from '../data/content'

const entries = Object.entries(sectionLabels)

/** Teks vertikal tetap di kiri/kanan + garis progress scroll. Dekoratif. */
export default function SideRail() {
  const labels = useRef([])
  const progress = useRef(null)
  const index = useRef(null)

  useLayoutEffect(() => {
    const reduced = prefersReducedMotion()
    let current = 0
    const ctx = gsap.context(() => {
      labels.current.forEach((el, i) => gsap.set(el, { yPercent: i === 0 ? 0 : 100 }))

      const show = (i, dir) => {
        if (i === current) return
        const prev = labels.current[current]
        const next = labels.current[i]
        current = i
        index.current.textContent = `${String(i + 1).padStart(2, '0')} / ${String(entries.length).padStart(2, '0')}`
        if (reduced) {
          gsap.set(prev, { yPercent: 100 })
          gsap.set(next, { yPercent: 0 })
          return
        }
        gsap.to(prev, { yPercent: -100 * dir, duration: 0.8, ease: 'expo.out', overwrite: true })
        gsap.fromTo(next, { yPercent: 100 * dir }, { yPercent: 0, duration: 0.8, ease: 'expo.out', overwrite: true })
      }

      entries.forEach(([id], i) => {
        const section = document.getElementById(id)
        if (!section) return
        ScrollTrigger.create({
          trigger: section,
          start: 'top 55%',
          end: 'bottom 55%',
          onEnter: () => show(i, 1),
          onEnterBack: () => show(i, -1),
        })
      })

      gsap.to(progress.current, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: reduced ? true : 0.4 },
      })
    })
    return () => ctx.revert()
  }, [])

  return (
    <>
      <div className="rail rail--left" aria-hidden="true">
        <span className="rail__text">
          <b>{person.name}</b> &nbsp;&mdash;&nbsp; Portfolio {site.year}
        </span>
      </div>
      <div className="rail rail--right" aria-hidden="true">
        <div className="rail__track">
          <div className="rail__progress" ref={progress} />
        </div>
        <div className="rail__labels">
          {entries.map(([id, text], i) => (
            <span className="rail__label" key={id} ref={(el) => (labels.current[i] = el)}>
              {text}
            </span>
          ))}
        </div>
        <span className="rail__index" ref={index}>
          01 / {String(entries.length).padStart(2, '0')}
        </span>
      </div>
    </>
  )
}
