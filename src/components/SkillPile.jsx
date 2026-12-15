import { useEffect, useRef, useState } from 'react'
import { visibleTick } from '../lib/visibleTick'
import { mouse, mouseVelocity } from '../hooks/useMouse'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import { skills } from '../data/content'

const tags = [
  ...skills.items.map((s) => ({ text: s.name, kind: 'main' })),
  ...skills.interests.map((text) => ({ text, kind: 'interest' })),
  ...skills.softSkills.map((text) => ({ text, kind: 'soft' })),
]
const SUB = 4 // langkah fisika per frame 60fps
const ENDS = [
  ['ax', 'ay', 'pax', 'pay'],
  ['bx', 'by', 'pbx', 'pby'],
]
const clamp = (n, lo, hi) => (n < lo ? lo : n > hi ? hi : n)

/** Titik terdekat antara dua ruas garis, sebagai parameter 0..1 di tiap ruas. */
function closest(a, b) {
  const ux = a.bx - a.ax
  const uy = a.by - a.ay
  const vx = b.bx - b.ax
  const vy = b.by - b.ay
  const wx = a.ax - b.ax
  const wy = a.ay - b.ay
  const A = ux * ux + uy * uy || 1e-6
  const C = vx * vx + vy * vy || 1e-6
  const B = ux * vx + uy * vy
  const D = ux * wx + uy * wy
  const E = vx * wx + vy * wy
  const den = A * C - B * B
  let s = den > 1e-3 * A * C ? clamp((B * E - C * D) / den, 0, 1) : 0.5
  const t = clamp((B * s + E) / C, 0, 1)
  s = clamp((B * t - D) / A, 0, 1)
  return [s, t]
}

/**
 * Label skill yang jatuh, bertumpuk, dan bisa dilempar. Tiap label adalah kapsul:
 * dua titik ujung berjarak tetap (Verlet) dengan jari-jari setengah tingginya.
 */
export default function SkillPile() {
  const box = useRef(null)
  const floating = useRef(false)
  const [zeroG, setZeroG] = useState(false)
  const [live] = useState(() => !prefersReducedMotion())

  useEffect(() => {
    if (!live) return
    const el = box.current
    const items = [...el.querySelectorAll('li')]
    let W = 0
    let H = 0
    let bodies = []
    let dropped = false
    let held = null

    const write = (b) => {
      const cx = (b.ax + b.bx) / 2
      const cy = (b.ay + b.by) / 2
      let a = Math.atan2(b.by - b.ay, b.bx - b.ax)
      // kapsulnya simetris, jadi tulisan yang terbalik cukup diputar balik
      if (Math.abs(a) > (b.turned ? 1.45 : 1.75)) {
        b.turned = true
        a += Math.PI
      } else b.turned = false
      b.node.style.transform = `translate(${(cx - b.w / 2).toFixed(2)}px, ${(cy - b.h / 2).toFixed(2)}px) rotate(${a.toFixed(4)}rad)`
    }
    const build = () => {
      W = el.clientWidth
      H = el.clientHeight
      held = null
      bodies = items.map((node, i) => {
        const w = node.offsetWidth
        const h = node.offsetHeight
        const half = Math.max((w - h) / 2, 1)
        const cx = w / 2 + ((i * 0.618) % 1) * Math.max(W - w, 0)
        const cy = -h - i * h * 0.9
        const t = (((i * 47) % 50) - 25) * 0.012
        const ax = cx - Math.cos(t) * half
        const bx = cx + Math.cos(t) * half
        const ay = cy - Math.sin(t) * half
        const by = cy + Math.sin(t) * half
        const b = { node, w, h, r: h / 2, len: half * 2, ax, ay, bx, by, pax: ax, pay: ay, pbx: bx, pby: by }
        write(b)
        return b
      })
    }
    build()
    let lastW = W
    const ro = new ResizeObserver(() => {
      if (Math.abs(el.clientWidth - lastW) < 2) return
      lastW = el.clientWidth
      build()
    })
    ro.observe(el)
    let alive = true
    document.fonts.ready.then(() => alive && !dropped && build())

    const start = new IntersectionObserver(([e]) => e.isIntersecting && (dropped = true), { threshold: 0.35 })
    start.observe(el)

    const moveEnds = (b, t, dx, dy) => {
      const k = 1 / ((1 - t) ** 2 + t * t)
      b.ax += dx * (1 - t) * k
      b.ay += dy * (1 - t) * k
      b.bx += dx * t * k
      b.by += dy * t * k
    }

    const wall = (b, X, Y, PX, PY) => {
      const { r } = b
      const vx = b[X] - b[PX]
      const vy = b[Y] - b[PY]
      const air = floating.current
      if (b[X] < r || b[X] > W - r) {
        b[X] = b[X] < r ? r : W - r
        b[PX] = b[X] + vx * 0.4
      }
      const top = air ? r : -1e5 // tanpa gravitasi, kotaknya juga punya langit-langit
      if (b[Y] > H - r || b[Y] < top) {
        b[Y] = b[Y] < top ? top : H - r
        b[PY] = b[Y] + vy * (air ? 0.9 : 0.3)
        b[PX] = b[X] - vx * (air ? 1 : 0.93)
      }
    }

    const separate = (a, b, first) => {
      const R = a.r + b.r
      const far = a.len + b.len + R * 2
      if (Math.abs(a.ax + a.bx - b.ax - b.bx) > far || Math.abs(a.ay + a.by - b.ay - b.by) > far) return
      const [s, t] = closest(a, b)
      let dx = a.ax + (a.bx - a.ax) * s - b.ax - (b.bx - b.ax) * t
      let dy = a.ay + (a.by - a.ay) * s - b.ay - (b.by - b.ay) * t
      let d = Math.hypot(dx, dy)
      if (d >= R) return
      if (d < 1e-4) {
        dx = 0
        dy = 1
        d = 1
      }
      const f = ((R - d) / d) * 0.4
      moveEnds(a, s, dx * f, dy * f)
      moveEnds(b, t, -dx * f, -dy * f)
      if (!first || floating.current) return
      // gesekan antarlabel supaya tumpukan cepat tenang
      for (const [X, Y, PX, PY] of ENDS) {
        a[PX] += (a[X] - a[PX]) * 0.02
        a[PY] += (a[Y] - a[PY]) * 0.02
        b[PX] += (b[X] - b[PX]) * 0.02
        b[PY] += (b[Y] - b[PY]) * 0.02
      }
    }

    const step = (time) => {
      const air = floating.current
      const g = air ? 0 : 0.6 / (SUB * SUB)
      const damp = air ? 0.9995 : 0.9985
      bodies.forEach((b, i) => {
        const drift = air ? Math.sin(time * 0.7 + i * 1.7) * 0.0007 : 0
        for (const [X, Y, PX, PY] of ENDS) {
          const vx = clamp((b[X] - b[PX]) * damp, -14, 14)
          const vy = clamp((b[Y] - b[PY]) * damp, -14, 14)
          b[PX] = b[X]
          b[PY] = b[Y]
          b[X] += vx + drift
          b[Y] += vy + g + drift * 0.6
        }
      })
      if (held) {
        const { b, t } = held
        moveEnds(b, t, (held.x - b.ax - (b.bx - b.ax) * t) * 0.14, (held.y - b.ay - (b.by - b.ay) * t) * 0.14)
      }
      for (let k = 0; k < 3; k++) {
        for (const b of bodies) {
          const dx = b.bx - b.ax
          const dy = b.by - b.ay
          const d = Math.hypot(dx, dy) || 1e-6
          const f = ((d - b.len) / d) * 0.5
          b.ax += dx * f
          b.ay += dy * f
          b.bx -= dx * f
          b.by -= dy * f
        }
        for (let i = 0; i < bodies.length; i++)
          for (let j = i + 1; j < bodies.length; j++) separate(bodies[i], bodies[j], k === 0)
        for (const b of bodies) ENDS.forEach((keys) => wall(b, ...keys))
      }
    }

    let carry = 0
    const stop = visibleTick(
      el,
      (f, time) => {
        if (!dropped) return
        const o = el.getBoundingClientRect()
        const mx = mouse.x - o.left
        const my = mouse.y - o.top
        // kursor atau jari yang lewat ikut mendorong label
        if (!held && mx > 0 && mx < W && my > 0 && my < H) {
          const { vx, vy } = mouseVelocity()
          for (const b of bodies) {
            if (Math.abs((b.ax + b.bx) / 2 - mx) > b.w / 2 || Math.abs((b.ay + b.by) / 2 - my) > b.h) continue
            b.pax -= vx * 0.012
            b.pbx -= vx * 0.012
            b.pay -= vy * 0.012
            b.pby -= vy * 0.012
          }
        }
        for (carry += f * SUB; carry >= 1; carry--) step(time)
        bodies.forEach(write)
      },
      '0px',
    )

    const down = (e) => {
      const node = e.target.closest('li')
      if (!node || e.button) return
      const b = bodies[items.indexOf(node)]
      const o = el.getBoundingClientRect()
      const x = e.clientX - o.left
      const y = e.clientY - o.top
      const t = ((x - b.ax) * (b.bx - b.ax) + (y - b.ay) * (b.by - b.ay)) / (b.len * b.len)
      held = { b, t: clamp(t, 0, 1), x, y, id: e.pointerId }
      el.setPointerCapture(e.pointerId)
    }
    const move = (e) => {
      if (!held || held.id !== e.pointerId) return
      const o = el.getBoundingClientRect()
      held.x = e.clientX - o.left
      held.y = e.clientY - o.top
    }
    const up = () => (held = null)
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    return () => {
      alive = false
      stop()
      ro.disconnect()
      start.disconnect()
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
  }, [live])

  const toggle = () => {
    floating.current = !floating.current
    setZeroG(floating.current)
  }

  return (
    <div className="pile">
      <ul className={`pile__box ${live ? 'is-live' : ''}`} ref={box}>
        {tags.map((t) => (
          <li key={t.text} className={`pile__tag pile__tag--${t.kind}`} data-cursor="hover">
            {t.text}
          </li>
        ))}
      </ul>
      {live && (
        <div className="pile__bar">
          <span>{skills.pile.hint}</span>
          <button type="button" className="btn btn--outline btn--small" onClick={toggle}>
            {zeroG ? skills.pile.off : skills.pile.on}
          </button>
        </div>
      )}
    </div>
  )
}
