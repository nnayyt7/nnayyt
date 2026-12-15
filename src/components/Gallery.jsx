import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { visibleTick } from '../lib/visibleTick'
import { scrollState } from '../hooks/useLenis'
import { mouse, mouseVelocity } from '../hooks/useMouse'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import SpringText from './SpringText'
import { ArrowIcon, ArrowLeftIcon } from './Icons'
import { gallery } from '../data/content'

const LINE_Y = 46 // tinggi tali di ujung layar (px dari atas viewport galeri)

/**
 * Foto cetak yang dijepit di tali jemuran, seperti di kamar gelap. Tali melendut
 * di tengah layar; tiap foto adalah bandul yang berayun mengikuti geseran.
 */
export default function Gallery() {
  const viewport = useRef(null)
  const track = useRef(null)
  const line = useRef(null)
  const api = useRef({ nudge: () => {} })

  useEffect(() => {
    const vp = viewport.current
    const tr = track.current
    const reduced = prefersReducedMotion()
    const prints = [...tr.children].map((node, i) => ({ node, left: 0, w: 0, h: 0, a: 0, v: 0, k: 0.011 + (i % 4) * 0.0012 }))
    let vw = 0
    let min = 0
    let x = 0
    let target = 0
    let drag = null

    const measure = () => {
      vw = vp.clientWidth
      min = Math.min(0, vw - tr.scrollWidth)
      target = gsap.utils.clamp(min, 0, target)
      prints.forEach((p) => {
        p.left = p.node.offsetLeft
        p.w = p.node.offsetWidth
        p.h = p.node.offsetHeight
      })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(vp)
    ro.observe(tr)

    const down = (e) => {
      if (e.button) return
      drag = { x: e.clientX, from: target, last: e.clientX, v: 0 }
      vp.setPointerCapture(e.pointerId)
    }
    const move = (e) => {
      if (!drag) return
      drag.v = e.clientX - drag.last
      drag.last = e.clientX
      let t = drag.from + e.clientX - drag.x
      if (t > 0) t *= 0.35 // tahanan karet di ujung
      if (t < min) t = min + (t - min) * 0.35
      target = t
    }
    const up = () => {
      if (!drag) return
      target = gsap.utils.clamp(min, 0, target + drag.v * 14)
      drag = null
    }
    vp.addEventListener('pointerdown', down)
    vp.addEventListener('pointermove', move)
    vp.addEventListener('pointerup', up)
    vp.addEventListener('pointercancel', up)

    let vel = 0
    const stop = visibleTick(vp, (f, time) => {
      const prev = x
      x += (target - x) * Math.min((drag ? 0.25 : 0.075) * f, 1)
      const nextVel = (x - prev) / f
      const jerk = nextVel - vel
      vel = nextVel
      tr.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`

      const sag = Math.min(vw * 0.045, 46)
      const ropeY = (sx) => {
        const t = gsap.utils.clamp(-0.4, 1.4, sx / vw)
        const wave = reduced ? 0 : Math.sin(time * 1.1 + t * 5) * 2.2
        return LINE_Y + sag * 4 * t * (1 - t) + wave
      }
      const o = vp.getBoundingClientRect()
      const mx = mouse.x - o.left
      const my = mouse.y - o.top
      const mv = mouseVelocity().vx
      for (const p of prints) {
        const cx = p.left + p.w / 2 + x
        if (cx < -p.w * 1.5 || cx > vw + p.w * 1.5) continue
        const y = ropeY(cx)
        if (!reduced) {
          p.v -= jerk * 0.07 + vel * 0.0016 * f
          p.v += scrollState.velocity * 0.0018 * f * (p.k > 0.013 ? 1 : -1)
          if (!drag && Math.abs(mx - cx) < p.w / 2 && my > y && my < y + p.h) p.v -= mv * 0.012 * ((my - y) / p.h) * f
          p.v = (p.v - p.a * p.k * f) * 0.982 ** f
          p.a = gsap.utils.clamp(-28, 28, p.a + p.v * f)
        }
        p.node.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) rotate(${p.a.toFixed(3)}deg)`
      }
      let d = ''
      for (let i = 0; i <= 24; i++) d += `${i ? 'L' : 'M'}${((vw * i) / 24).toFixed(1)} ${ropeY((vw * i) / 24).toFixed(1)}`
      line.current.setAttribute('d', d)
    })

    // foto berada di track yang digeser transform, jadi muat semuanya begitu galeri mendekat
    const load = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        tr.querySelectorAll('img').forEach((img) => (img.loading = 'eager'))
        load.disconnect()
      },
      { rootMargin: '1200px' },
    )
    load.observe(vp)

    api.current.nudge = (dir) => {
      const step = (prints[1]?.w || 300) + 30
      target = gsap.utils.clamp(min, 0, target - dir * step)
    }

    return () => {
      stop()
      load.disconnect()
      ro.disconnect()
      vp.removeEventListener('pointerdown', down)
      vp.removeEventListener('pointermove', move)
      vp.removeEventListener('pointerup', up)
      vp.removeEventListener('pointercancel', up)
    }
  }, [])

  return (
    <section className="section gallery" id="galeri" data-section aria-labelledby="galeri-title">
      <div className="container section-head">
        <div>
          <h2 className="h2" id="galeri-title">
            <SpringText text={gallery.title.join(' ')} />
          </h2>
          <p className="lead">
            {gallery.note.text} {gallery.note.eyebrow}.
          </p>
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

      <div className="gallery__viewport" ref={viewport} data-cursor-label="Geser">
        <svg className="gallery__line" width="100%" height="120" aria-hidden="true">
          <path ref={line} fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        <ul className="gallery__track" ref={track}>
          {[...gallery.items, ...gallery.self].map((g) => (
            <li className={`print ${g.width / g.height > 1.2 ? 'print--wide' : ''}`} key={g.src}>
              <span className="print__clip" aria-hidden="true" />
              <figure>
                <img
                  src={g.src}
                  width={g.width}
                  height={g.height}
                  style={{ aspectRatio: `${g.width} / ${g.height}` }}
                  alt={g.alt}
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                />
                <figcaption>{g.caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
