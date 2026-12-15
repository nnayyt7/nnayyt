import { useEffect, useRef } from 'react'
import { visibleTick } from '../lib/visibleTick'
import { mouse } from '../hooks/useMouse'
import { prefersReducedMotion } from '../hooks/useReducedMotion'

const REACH = 46 // sejauh mana senar bisa ditarik sebelum lepas (px)

/** Garis pemisah yang berperilaku seperti senar: tersangkut kursor/jari, lalu bergetar. */
export default function StringLine({ className = '' }) {
  const root = useRef(null)
  const path = useRef(null)

  useEffect(() => {
    const el = root.current
    const p = path.current
    const mid = REACH + 4
    let w = 0
    const draw = (x, a) =>
      p.setAttribute(
        'd',
        `M0 ${mid} C${x * 0.6} ${mid} ${x * 0.82} ${mid + a} ${x} ${mid + a} S${x + (w - x) * 0.4} ${mid} ${w} ${mid}`,
      )
    const ro = new ResizeObserver(() => {
      w = el.clientWidth
      draw(w / 2, 0)
    })
    ro.observe(el)
    if (prefersReducedMotion()) return () => ro.disconnect()

    let px = 0.3
    let a = 0
    let v = 2.4 // getaran kecil saat pertama terlihat
    let held = false
    let last = null

    const stop = visibleTick(
      el,
      (f) => {
        const r = el.getBoundingClientRect()
        const off = mouse.y - (r.top + r.height / 2)
        const inX = mouse.x > r.left && mouse.x < r.right
        if (!held && inX && last !== null && Math.abs(off) < REACH * 2 && off * last <= 0 && off !== last) held = true
        last = inX && mouse.y > -999 ? off : null
        if (held && (!inX || Math.abs(off) > REACH)) held = false
        if (held) {
          px = Math.min(Math.max((mouse.x - r.left) / w, 0.04), 0.96)
          a += (off - a) * Math.min(0.7 * f, 1)
          v = 0
        } else {
          if (Math.abs(a) < 0.08 && Math.abs(v) < 0.08) {
            if (a) draw(px * w, (a = 0))
            return
          }
          v = (v - a * 0.34 * f) * 0.945 ** f
          a += v * f
        }
        draw(px * w, a)
      },
      '0px',
    )
    return () => {
      stop()
      ro.disconnect()
    }
  }, [])

  return (
    <div className={`string ${className}`} ref={root} aria-hidden="true">
      <svg width="100%" height={(REACH + 4) * 2}>
        <path ref={path} fill="none" stroke="currentColor" strokeWidth="1.25" />
      </svg>
    </div>
  )
}
