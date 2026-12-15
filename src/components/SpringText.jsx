import { useEffect, useRef } from 'react'
import { onReady } from '../lib/ready'
import { visibleTick } from '../lib/visibleTick'
import { mouse, mouseVelocity } from '../hooks/useMouse'
import { prefersReducedMotion } from '../hooks/useReducedMotion'

/**
 * Teks yang tiap hurufnya digantung pada pegas. Huruf naik satu per satu saat
 * muncul, lalu tersibak oleh kursor atau jari dan kembali ke tempatnya.
 * onLoad = mulai setelah intro selesai, selain itu saat masuk layar.
 */
export default function SpringText({ text, as: Tag = 'span', className = '', delay = 0, onLoad = false, ...rest }) {
  const ref = useRef(null)
  const words = String(text).split(' ')

  useEffect(() => {
    const el = ref.current
    if (prefersReducedMotion()) return
    const nodes = [...el.querySelectorAll('.st-char')]
    const size = parseFloat(getComputedStyle(el).fontSize)
    const reach = Math.max(size * 1.5, 56)
    const chars = nodes.map((node, i) => ({
      node,
      bx: 0,
      by: 0,
      x: 0,
      y: size * 0.9,
      r: ((i * 37) % 29) - 14,
      vx: 0,
      vy: 0,
      vr: 0,
      wait: delay * 60 + i * 1.5,
      shown: false,
    }))
    el.classList.add('is-armed')

    const measure = () => {
      const o = el.getBoundingClientRect()
      const old = nodes.map((n) => n.style.transform)
      nodes.forEach((n) => (n.style.transform = 'none'))
      chars.forEach((c) => {
        const r = c.node.getBoundingClientRect()
        c.bx = r.left - o.left + r.width / 2
        c.by = r.top - o.top + r.height / 2
      })
      nodes.forEach((n, i) => (n.style.transform = old[i]))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)

    let started = !onLoad
    let resting = false
    const unsub = onLoad ? onReady(() => (started = true)) : () => {}

    const stop = visibleTick(
      el,
      (f) => {
        if (!started) return
        const o = el.getBoundingClientRect()
        const mx = mouse.x - o.left
        const my = mouse.y - o.top
        const near = mx > -reach && mx < o.width + reach && my > -reach && my < o.height + reach
        if (resting && !near) return
        const { vx, vy } = mouseVelocity()
        let energy = 0
        for (const c of chars) {
          if (c.wait > 0) {
            c.wait -= f
            energy = 1e3
            continue
          }
          if (!c.shown) {
            c.shown = true
            c.node.classList.add('is-in')
          }
          if (near) {
            const dx = c.bx + c.x * 0.4 - mx
            const dy = c.by + c.y * 0.4 - my
            const d = Math.hypot(dx, dy)
            if (d < reach) {
              const k = (1 - d / reach) ** 2
              c.vx += ((dx / (d || 1)) * 0.5 + vx * 0.13) * k * f
              c.vy += ((dy / (d || 1)) * 0.5 + vy * 0.13) * k * f
              c.vr += (vx * 0.16 + dx * 0.008) * k * f
            }
          }
          const damp = 0.86 ** f
          c.vx = (c.vx - c.x * 0.055 * f) * damp
          c.vy = (c.vy - c.y * 0.055 * f) * damp
          c.vr = (c.vr - c.r * 0.06 * f) * damp
          c.x += c.vx * f
          c.y += c.vy * f
          c.r += c.vr * f
          energy += Math.abs(c.x) + Math.abs(c.y) + Math.abs(c.vx) + Math.abs(c.vy) + Math.abs(c.r) * 0.2
          c.node.style.transform = `translate(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px) rotate(${c.r.toFixed(2)}deg)`
        }
        resting = energy < 0.05 * chars.length
      },
      '0px',
    )

    return () => {
      stop()
      unsub()
      ro.disconnect()
      el.classList.remove('is-armed')
      nodes.forEach((n) => {
        n.classList.remove('is-in')
        n.style.transform = ''
      })
    }
  }, [text, delay, onLoad])

  return (
    <Tag ref={ref} className={`st ${className}`} {...rest}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i}>
            <span className="st-word">
              {[...w].map((ch, j) => (
                <span className="st-char" key={j}>
                  {ch}
                </span>
              ))}
            </span>
            {i < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </Tag>
  )
}
