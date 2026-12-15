import { useEffect, useRef } from 'react'
import { visibleTick } from '../lib/visibleTick'
import { scrollState } from '../hooks/useLenis'
import { mouse, mouseVelocity } from '../hooks/useMouse'
import { prefersReducedMotion } from '../hooks/useReducedMotion'

/**
 * Kartu yang bergantung di tepi atasnya: berayun saat disapu kursor/jari atau
 * saat halaman digulir, dan bisa ditarik lalu membal kembali.
 */
export default function SwayCard({ as: Tag = 'div', className = '', pull = 0.55, children, onClick, ...rest }) {
  const ref = useRef(null)
  const moved = useRef(0)

  useEffect(() => {
    const el = ref.current
    if (prefersReducedMotion()) return
    const s = { x: 0, y: 0, r: 0, tx: 0, ty: 0, vx: 0, vy: 0, vr: 0 }
    let drag = null
    let resting = false

    const down = (e) => {
      if (e.button) return
      moved.current = 0
      drag = { x: e.clientX, y: e.clientY, dx: 0, dy: 0 }
    }
    const move = (e) => {
      if (!drag) return
      drag.dx = e.clientX - drag.x
      drag.dy = e.clientY - drag.y
      moved.current = Math.max(moved.current, Math.hypot(drag.dx, drag.dy))
    }
    const up = () => (drag = null)
    const noDrag = (e) => e.preventDefault()
    el.addEventListener('pointerdown', down)
    el.addEventListener('dragstart', noDrag)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)

    const stop = visibleTick(el.parentElement, (f) => {
      const o = el.parentElement.getBoundingClientRect()
      const nx = (mouse.x - o.left) / o.width
      const ny = (mouse.y - o.top) / o.height
      const over = nx > 0 && nx < 1 && ny > 0 && ny < 1
      const sv = scrollState.velocity
      if (resting && !over && !drag && Math.abs(sv) < 2) return

      if (over && !drag) s.vr += mouseVelocity().vx * 0.011 * ny * f
      s.vr += Math.max(-30, Math.min(30, sv)) * 0.0022 * (o.left + o.width / 2 < window.innerWidth / 2 ? 1 : -1) * f
      const gx = drag ? drag.dx * pull : 0
      const gy = drag ? drag.dy * pull : 0
      const k = drag ? 0.2 : 0.06
      const d = (drag ? 0.62 : 0.88) ** f
      s.vx = (s.vx + (gx - s.x) * k * f) * d
      s.vy = (s.vy + (gy - s.y) * k * f) * d
      s.vr = (s.vr - s.r * 0.03 * f - s.vx * 0.014 * f) * 0.955 ** f
      s.x += s.vx * f
      s.y += s.vy * f
      s.r += s.vr * f
      s.tx += ((over ? (0.5 - ny) * 7 : 0) - s.tx) * 0.1 * f
      s.ty += ((over ? (nx - 0.5) * 9 : 0) - s.ty) * 0.1 * f
      el.style.transform = `perspective(1100px) translate(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px) rotateX(${s.tx.toFixed(2)}deg) rotateY(${s.ty.toFixed(2)}deg) rotate(${s.r.toFixed(3)}deg)`
      resting =
        !drag && !over && Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.r) + Math.abs(s.vr) + Math.abs(s.tx) + Math.abs(s.ty) < 0.04
    })
    return () => {
      stop()
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('dragstart', noDrag)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      el.style.transform = ''
    }
  }, [pull])

  // habis ditarik jangan dianggap klik (Enter di keyboard punya detail 0)
  const click = (e) => {
    if (moved.current > 8 && e.detail !== 0) return
    onClick(e)
  }
  return (
    <Tag ref={ref} className={`sway ${className}`} onClick={onClick && click} {...rest}>
      {children}
    </Tag>
  )
}
