import { useEffect } from 'react'

/**
 * Posisi mouse/jari global yang dimutasi langsung (bukan state React).
 * x, y = piksel layar; vx, vy = kecepatan (px per frame 60fps), meluruh sendiri.
 * Di layar sentuh nilainya mengikuti jari, juga saat halaman sedang digulir.
 */
const AWAY = -9999
export const mouse = { x: AWAY, y: AWAY, vx: 0, vy: 0 }

let users = 0
let lastT = 0

function track(x, y) {
  const now = performance.now()
  if (mouse.x !== AWAY) {
    const f = Math.max((now - lastT) / 16.67, 0.25)
    mouse.vx += ((x - mouse.x) / f - mouse.vx) * 0.5
    mouse.vy += ((y - mouse.y) / f - mouse.vy) * 0.5
  }
  mouse.x = x
  mouse.y = y
  lastT = now
}

/** Kecepatan saat ini; nol kalau pointer sudah diam. */
export function mouseVelocity() {
  const idle = performance.now() - lastT
  const k = idle > 100 ? 0 : 1 - idle / 100
  return { vx: mouse.vx * k, vy: mouse.vy * k }
}

const onMove = (e) => e.pointerType !== 'touch' && track(e.clientX, e.clientY)
const onTouch = (e) => {
  const t = e.touches[0]
  if (e.type === 'touchstart') leave()
  track(t.clientX, t.clientY)
}
const leave = () => {
  mouse.x = mouse.y = AWAY
  mouse.vx = mouse.vy = 0
}

export function useMouse() {
  useEffect(() => {
    const o = { passive: true }
    if (users++ === 0) {
      window.addEventListener('pointermove', onMove, o)
      window.addEventListener('touchstart', onTouch, o)
      window.addEventListener('touchmove', onTouch, o)
      window.addEventListener('touchend', leave, o)
      window.addEventListener('touchcancel', leave, o)
      document.documentElement.addEventListener('pointerleave', leave)
    }
    return () => {
      if (--users > 0) return
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('touchstart', onTouch)
      window.removeEventListener('touchmove', onTouch)
      window.removeEventListener('touchend', leave)
      window.removeEventListener('touchcancel', leave)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])
}
