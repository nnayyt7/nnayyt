import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../hooks/useReducedMotion'

/** "SCROLL" vertikal + titik lime yang meluncur turun; memudar setelah user scroll. */
export default function ScrollHint() {
  const root = useRef(null)
  const dot = useRef(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap
        .timeline({ repeat: -1, repeatDelay: 0.5 })
        .fromTo(dot.current, { y: -6, opacity: 0 }, { y: 64, duration: 1.8, ease: 'expo.inOut' })
        .to(dot.current, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0)
        .to(dot.current, { opacity: 0, duration: 0.5, ease: 'power2.in' }, 1.3)

      gsap.to(root.current, {
        opacity: 0,
        y: 24,
        ease: 'none',
        scrollTrigger: { start: 0, end: 260, scrub: 0.5 },
      })
    })
    return () => ctx.revert()
  }, [])

  return (
    <div className="scroll-hint" ref={root} aria-hidden="true">
      <span className="scroll-hint__text">SCROLL</span>
      <span className="scroll-hint__line">
        <span className="scroll-hint__dot" ref={dot} />
      </span>
    </div>
  )
}
