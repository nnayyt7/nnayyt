import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'

/**
 * Titik + lingkaran pengikut (lerp). Membesar di elemen interaktif,
 * berubah jadi label di elemen dengan data-cursor-label. Hanya untuk desktop.
 */
export default function Cursor() {
  const root = useRef(null)
  const dot = useRef(null)
  const ring = useRef(null)
  const label = useRef(null)

  useEffect(() => {
    const html = document.documentElement
    html.classList.add('has-cursor')
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.12, ease: 'power3.out' })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.12, ease: 'power3.out' })
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.55, ease: 'power3.out' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.55, ease: 'power3.out' })
    let visible = false
    let state = ''

    const setState = (next, text) => {
      if (next === state) return
      state = next
      root.current.classList.toggle('is-label', next === 'label')
      if (text) label.current.textContent = text
      gsap.to(ring.current, {
        scale: next === 'label' ? 2.1 : next === 'hover' ? 1.6 : 1,
        duration: 0.6,
        ease: 'expo.out',
      })
      gsap.to(dot.current, { scale: next ? 0 : 1, duration: 0.4, ease: 'power3.out' })
    }

    const move = (e) => {
      if (e.pointerType === 'touch') return
      if (!visible) {
        visible = true
        gsap.set([dot.current, ring.current], { x: e.clientX, y: e.clientY })
        gsap.to([dot.current, ring.current], { opacity: 1, duration: 0.4 })
      }
      dx(e.clientX)
      dy(e.clientY)
      rx(e.clientX)
      ry(e.clientY)
    }
    const over = (e) => {
      const target = e.target.closest('[data-cursor-label], [data-cursor], a, button')
      if (!target) return setState('')
      const text = target.getAttribute('data-cursor-label')
      if (text) setState('label', text)
      else setState('hover')
    }
    const leaveWindow = () => {
      visible = false
      gsap.to([dot.current, ring.current], { opacity: 0, duration: 0.3 })
    }
    const down = () => gsap.to(ring.current, { scale: '*=0.85', duration: 0.2 })
    const up = () => {
      const s = state
      state = '_'
      setState(s)
    }

    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', over)
    document.documentElement.addEventListener('pointerleave', leaveWindow)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    return () => {
      html.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', leaveWindow)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      gsap.killTweensOf([dot.current, ring.current])
    }
  }, [])

  return (
    <div className="cursor" ref={root} aria-hidden="true">
      <div className="cursor__dot" ref={dot} />
      <div className="cursor__ring" ref={ring}>
        <span className="cursor__ring-bg" />
        <span className="cursor__label" ref={label} />
      </div>
    </div>
  )
}
