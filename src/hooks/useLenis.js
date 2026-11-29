import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { isReady, onReady } from '../lib/ready'

/**
 * Status scroll global, dibaca oleh marquee / ticker (tanpa state React).
 * velocity: px per frame (bertanda), progress: 0..1
 */
export const scrollState = { velocity: 0, progress: 0, lenis: null }

export function scrollToTarget(target) {
  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (!el) return
  if (scrollState.lenis) {
    scrollState.lenis.scrollTo(el, { duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) })
  } else {
    el.scrollIntoView({ behavior: 'auto', block: 'start' })
  }
}

/** Lenis + ScrollTrigger dalam satu gsap.ticker (satu rAF). Aman di StrictMode. */
export function useLenis(enabled) {
  useEffect(() => {
    if (!enabled) {
      // Tanpa smooth scroll: tetap hitung velocity dari scroll native
      let last = window.scrollY
      const tick = () => {
        const y = window.scrollY
        scrollState.velocity = y - last
        last = y
        const max = document.documentElement.scrollHeight - window.innerHeight
        scrollState.progress = max > 0 ? y / max : 0
      }
      gsap.ticker.add(tick)
      return () => gsap.ticker.remove(tick)
    }

    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, autoRaf: false })
    scrollState.lenis = lenis

    const onScroll = (l) => {
      scrollState.velocity = l.velocity
      scrollState.progress = l.progress || 0
      ScrollTrigger.update()
    }
    lenis.on('scroll', onScroll)

    // Kunci scroll selama intro
    let unsub = () => {}
    if (!isReady()) {
      lenis.stop()
      unsub = onReady(() => lenis.start())
    }

    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      unsub()
      gsap.ticker.remove(tick)
      lenis.off('scroll', onScroll)
      lenis.destroy()
      scrollState.lenis = null
      scrollState.velocity = 0
    }
  }, [enabled])
}
