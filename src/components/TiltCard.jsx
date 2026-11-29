import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { isTouchDevice } from '../hooks/useIsTouch'
import { prefersReducedMotion } from '../hooks/useReducedMotion'

/** Tilt 3D + glare yang mengikuti kursor, kembali dengan easing saat kursor keluar. */
export default function TiltCard({ as: Tag = 'div', max = 7, className = '', children, ...rest }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el || isTouchDevice() || prefersReducedMotion()) return
    gsap.set(el, { transformPerspective: 1000 })
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.9, ease: 'power3.out' })
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.9, ease: 'power3.out' })
    const move = (e) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width
      const py = (e.clientY - r.top) / r.height
      ry((px - 0.5) * max * 2)
      rx(-(py - 0.5) * max * 2)
      el.style.setProperty('--gx', `${px * 100}%`)
      el.style.setProperty('--gy', `${py * 100}%`)
    }
    const leave = () => {
      rx(0)
      ry(0)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      gsap.killTweensOf(el)
      gsap.set(el, { rotationX: 0, rotationY: 0 })
    }
  }, [max])

  return (
    <Tag ref={ref} className={`tilt ${className}`} {...rest}>
      {children}
      <span className="tilt__glare" aria-hidden="true" />
    </Tag>
  )
}
