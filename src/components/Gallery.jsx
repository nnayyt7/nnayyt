import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import SplitReveal from './SplitReveal'
import GhostText from './GhostText'
import { ArrowIcon, ArrowLeftIcon } from './Icons'
import { gallery } from '../data/content'

/** Galeri geser horizontal: drag + inersia, gambar ber-parallax di dalam kartu. */
export default function Gallery() {
  const root = useRef(null)
  const viewport = useRef(null)
  const track = useRef(null)
  const api = useRef({ nudge: () => {} })

  useEffect(() => {
    const vp = viewport.current
    const tr = track.current
    const reduced = prefersReducedMotion()
    const imgs = [...tr.querySelectorAll('img')]
    const cards = [...tr.children]
    let x = 0
    let target = 0
    let min = 0
    let dragging = false
    let startX = 0
    let startTarget = 0
    let lastX = 0
    let vel = 0
    let moved = 0

    const measure = () => {
      min = Math.min(0, vp.clientWidth - tr.scrollWidth)
      target = gsap.utils.clamp(min, 0, target)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(vp)
    ro.observe(tr)

    const setX = gsap.quickSetter(tr, 'x', 'px')
    const setters = imgs.map((img) => gsap.quickSetter(img, 'x', 'px'))

    const down = (e) => {
      if (e.button !== undefined && e.button !== 0) return
      dragging = true
      moved = 0
      startX = lastX = e.clientX
      startTarget = target
      vel = 0
      vp.setPointerCapture?.(e.pointerId)
    }
    const move = (e) => {
      if (!dragging) return
      const dx = e.clientX - startX
      moved = Math.max(moved, Math.abs(dx))
      vel = e.clientX - lastX
      lastX = e.clientX
      // tahanan karet di ujung
      let t = startTarget + dx
      if (t > 0) t *= 0.35
      if (t < min) t = min + (t - min) * 0.35
      target = t
    }
    const up = () => {
      if (!dragging) return
      dragging = false
      target = gsap.utils.clamp(min, 0, target + vel * 14)
    }

    vp.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)

    const tick = (_t, dt) => {
      const f = Math.min(dt / 16.67, 3)
      const ease = dragging ? 0.25 : 0.075
      x += (target - x) * ease * f
      if (Math.abs(target - x) < 0.05) x = target
      setX(x)
      if (reduced) return
      const vw = window.innerWidth
      cards.forEach((c, i) => {
        if (!setters[i]) return
        const r = c.getBoundingClientRect()
        const center = r.left + r.width / 2
        setters[i](((center - vw / 2) / vw) * -40)
      })
    }
    gsap.ticker.add(tick)

    api.current.nudge = (dir) => {
      const step = (cards[0]?.offsetWidth || 300) + 18
      target = gsap.utils.clamp(min, 0, target - dir * step)
    }

    return () => {
      gsap.ticker.remove(tick)
      ro.disconnect()
      vp.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [])

  useLayoutEffect(() => {
    const reduced = prefersReducedMotion()
    const ctx = gsap.context(() => {
      gsap.from('.gcard', {
        opacity: 0,
        x: reduced ? 0 : 120,
        duration: 1.2,
        ease: 'expo.out',
        stagger: 0.08,
        scrollTrigger: { trigger: '.gallery__viewport', start: 'top 85%', once: true },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="section gallery" id="galeri" data-section ref={root} aria-labelledby="galeri-title">
      <GhostText text={gallery.ghost} style={{ top: '6%', right: '-6%' }} shift={-14} />
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">05 / Fotografi</p>
            <h2 className="h2" id="galeri-title">
              <SplitReveal text={gallery.title[0]} /> <SplitReveal text={gallery.title[1]} className="accent" delay={0.08} />
            </h2>
          </div>
          <div className="gallery__controls">
            <button className="icon-btn" aria-label="Foto sebelumnya" onClick={() => api.current.nudge(-1)}>
              <ArrowLeftIcon />
            </button>
            <button className="icon-btn" aria-label="Foto berikutnya" onClick={() => api.current.nudge(1)}>
              <ArrowIcon />
            </button>
          </div>
        </div>
      </div>

      <div className="gallery__viewport" ref={viewport} data-cursor-label="Drag">
        <ul className="gallery__track" ref={track}>
          <li className="gcard gcard--note">
            <span className="eyebrow" style={{ color: 'var(--ink)' }}>
              {gallery.note.eyebrow}
            </span>
            <p>{gallery.note.text}</p>
          </li>
          {[...gallery.items, ...gallery.self].map((g, i) => (
            <li className={`gcard ${g.width / g.height > 1.2 ? 'gcard--wide' : ''}`} key={g.src}>
              <figure style={{ height: '100%' }}>
                <img src={g.src} width={g.width} height={g.height} alt={g.alt} loading="lazy" decoding="async" draggable="false" />
                <figcaption>{g.caption}</figcaption>
              </figure>
              <span className="vlabel" aria-hidden="true">
                {String(i + 1).padStart(2, '0')} / {g.caption}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
