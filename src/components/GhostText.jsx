import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../hooks/useReducedMotion'

/** Kata raksasa outline di latar section, parallax berlawanan arah dengan scroll. */
export default function GhostText({ text, vertical = false, ink = false, className = '', style, shift = 18 }) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const prop = vertical ? 'yPercent' : 'xPercent'
      gsap.fromTo(
        el,
        { [prop]: shift },
        {
          [prop]: -shift,
          ease: 'none',
          scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        },
      )
    })
    return () => ctx.revert()
  }, [vertical, shift])

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={`ghost ${vertical ? 'ghost--vertical' : ''} ${ink ? 'ghost--ink' : ''} ${className}`}
      style={style}
    >
      {text}
    </span>
  )
}
