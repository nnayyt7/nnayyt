import { useEffect } from 'react'
import { gsap } from './gsap'
import { scrollState } from '../hooks/useLenis'
import { prefersReducedMotion } from '../hooks/useReducedMotion'

/**
 * Menggerakkan track marquee lewat gsap.ticker (rAF yang sama dengan Lenis).
 * Kecepatan & arah ikut velocity scroll, dengan inersia (lerp).
 * Track berisi 2 grup identik; posisi dibungkus di panjang satu grup.
 */
export function useTickerMarquee(trackRef, { axis = 'x', direction = 1, base = 0.6, boost = 0.35 } = {}) {
  useEffect(() => {
    const track = trackRef.current
    if (!track || prefersReducedMotion()) return
    const group = track.firstElementChild
    let size = 0
    const measure = () => {
      size = axis === 'x' ? group.offsetWidth : group.offsetHeight
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(group)

    const set = gsap.quickSetter(track, axis, 'px')
    let pos = 0
    let speed = base * direction

    const tick = (_t, dt) => {
      if (!size) return
      const f = Math.min(dt / 16.67, 3)
      const v = Math.max(-60, Math.min(60, scrollState.velocity))
      const target = direction * (base + v * boost)
      speed += (target - speed) * 0.06 * f
      pos -= speed * f
      pos = gsap.utils.wrap(-size, 0, pos)
      set(pos)
    }
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      ro.disconnect()
      gsap.set(track, { [axis]: 0 })
    }
  }, [trackRef, axis, direction, base, boost])
}
