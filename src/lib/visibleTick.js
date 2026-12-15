import { gsap } from './gsap'

/**
 * Menjalankan fn(dtFrame, waktu) di gsap.ticker hanya selama el ada di layar.
 * dtFrame = 1 pada 60fps. Mengembalikan fungsi pembersih.
 */
export function visibleTick(el, fn, margin = '80px') {
  let on = false
  const tick = (t, dt) => fn(Math.min(dt / 16.67, 2.5), t)
  const set = (next) => {
    if (next === on) return
    on = next
    if (on) gsap.ticker.add(tick)
    else gsap.ticker.remove(tick)
  }
  const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: margin })
  io.observe(el)
  return () => {
    io.disconnect()
    set(false)
  }
}
