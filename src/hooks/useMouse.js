import { useEffect } from 'react'

/**
 * Posisi mouse global yang dimutasi langsung (bukan state React).
 * x, y = piksel; nx, ny = -1..1 dari tengah layar.
 */
export const mouse = { x: 0, y: 0, nx: 0, ny: 0 }

let users = 0
const onMove = (e) => {
  mouse.x = e.clientX
  mouse.y = e.clientY
  mouse.nx = (e.clientX / window.innerWidth) * 2 - 1
  mouse.ny = (e.clientY / window.innerHeight) * 2 - 1
}

export function useMouse() {
  useEffect(() => {
    if (users++ === 0) window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      if (--users === 0) window.removeEventListener('pointermove', onMove)
    }
  }, [])
  return mouse
}
