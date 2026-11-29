import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { isTouchDevice } from '../hooks/useIsTouch'
import { prefersReducedMotion } from '../hooks/useReducedMotion'

/** Elemen tertarik ke kursor saat hover, lalu kembali dengan easing. */
export default function MagneticButton({ as: Tag = 'a', strength = 0.35, className = '', children, ...rest }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el || isTouchDevice() || prefersReducedMotion()) return
    const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power3.out' })
    const move = (e) => {
      const r = el.getBoundingClientRect()
      xTo((e.clientX - (r.left + r.width / 2)) * strength)
      yTo((e.clientY - (r.top + r.height / 2)) * strength)
    }
    const leave = () => {
      xTo(0)
      yTo(0)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      gsap.killTweensOf(el)
      gsap.set(el, { x: 0, y: 0 })
    }
  }, [strength])

  return (
    <Tag ref={ref} className={`magnetic ${className}`} data-cursor="hover" {...rest}>
      {children}
    </Tag>
  )
}
