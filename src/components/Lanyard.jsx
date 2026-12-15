import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createLanyard } from '../lib/lanyardPhysics'
import { hasWebGL } from '../lib/webgl'
import { onReady } from '../lib/ready'
import { useAccent } from '../lib/accent'
import { visibleTick } from '../lib/visibleTick'
import { scrollState } from '../hooks/useLenis'
import { mouse, mouseVelocity } from '../hooks/useMouse'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import { idCard } from '../data/content'
import SceneBoundary from './SceneBoundary'

const LanyardScene = lazy(() => import('../three/LanyardScene'))
const CLIP = 0.1 // jarak penjepit di atas kartu (bagian dari tinggi kartu)
const texts = { front: idCard.front, back: idCard.back, strap: idCard.strap }

/** Tanpa WebGL: kartu biasa tepat di tempat slot. */
function StaticCard({ slot }) {
  const root = useRef(null)
  useEffect(() => {
    const place = () => {
      const a = root.current.parentElement.getBoundingClientRect()
      const b = slot.current.getBoundingClientRect()
      Object.assign(root.current.style, {
        left: `${b.left - a.left}px`,
        top: `${b.top - a.top}px`,
        width: `${b.width}px`,
        height: `${b.height}px`,
      })
    }
    const ro = new ResizeObserver(place)
    ro.observe(slot.current)
    ro.observe(root.current.parentElement)
    return () => ro.disconnect()
  }, [slot])
  return (
    <div className="lanyard__static" ref={root}>
      <img src={idCard.photo} width="900" height="1100" alt={idCard.alt} />
      <strong>{idCard.front.title}</strong>
      <span>{idCard.front.lines.join(', ')}</span>
    </div>
  )
}

function OnMount({ fn }) {
  useEffect(() => fn(), [fn])
  return null
}

/**
 * Kartu ID di ujung tali. Kanvas 3D memenuhi induknya (arena lemparan), sedangkan
 * `.lanyard__slot` di dalam layout menentukan ukuran dan posisi diam kartu.
 * Tombol transparan mengikuti kartu dan menangani mouse, sentuhan, dan keyboard.
 */
export default function Lanyard({ slot, startFlipped = false, onAccent = false }) {
  const root = useRef(null)
  const hit = useRef(null)
  const gesture = useRef(null)
  const started = useRef(false)
  const accent = useAccent()
  const [size, setSize] = useState(null)
  const [inView, setInView] = useState(false)
  const [near, setNear] = useState(false)
  const [tabOn, setTabOn] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(() => !hasWebGL())
  const sim = useMemo(() => {
    const s = createLanyard()
    s.flipped = startFlipped
    s.yaw = startFlipped ? Math.PI : 0
    return s
  }, [startFlipped])
  const markLoaded = useCallback(() => setLoaded(true), [])
  const markFailed = useCallback(() => setFailed(true), [])

  // ukuran arena & kartu mengikuti layout
  useEffect(() => {
    if (failed) return
    const el = root.current
    const measure = () => {
      const a = el.getBoundingClientRect()
      const b = slot.current.getBoundingClientRect()
      if (!b.width) return
      sim.configure({
        W: a.width,
        Ht: a.height,
        cx: b.left - a.left + b.width / 2,
        cy: b.top - a.top + b.height / 2,
        w: b.width,
        h: b.height,
        clip: CLIP,
      })
      if (!started.current) sim.park()
      setSize({ w: b.width, h: b.height })
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    ro.observe(slot.current)
    return () => ro.disconnect()
  }, [sim, slot, failed])

  useEffect(() => {
    const el = root.current
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.12 })
    const pre = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '900px' })
    io.observe(el)
    pre.observe(el)
    const vis = () => setTabOn(!document.hidden)
    document.addEventListener('visibilitychange', vis)
    return () => {
      io.disconnect()
      pre.disconnect()
      document.removeEventListener('visibilitychange', vis)
    }
  }, [])

  // kartu jatuh begitu intro selesai, kanvas siap, dan bagian ini terlihat
  useEffect(() => {
    if (!loaded || !inView || !size || started.current) return
    return onReady(() => {
      started.current = true
      if (prefersReducedMotion()) sim.rest()
      else sim.drop()
    })
  }, [loaded, inView, size, sim])

  // sapuan kursor, guliran halaman, dan kemiringan HP ikut menggerakkan tali
  useEffect(() => {
    if (prefersReducedMotion() || failed) return
    const el = root.current
    const stop = visibleTick(el, () => {
      if (sim.frozen || sim.grab) return
      const sv = Math.max(-40, Math.min(40, scrollState.velocity))
      if (Math.abs(sv) > 1) sim.nudge(sv * 0.6, -sv * 1.4)
      const { vx, vy } = mouseVelocity()
      if (Math.abs(vx) + Math.abs(vy) < 0.5) return
      const o = el.getBoundingClientRect()
      const x = mouse.x - o.left
      const y = mouse.y - o.top
      for (const n of sim.rope) {
        const d = Math.hypot(n.x - x, n.y - y)
        if (d < 60) {
          n.px -= vx * 0.22 * (1 - d / 60)
          n.py -= vy * 0.1 * (1 - d / 60)
          sim.nudge(vx * 0.7 * (1 - d / 60), 0)
        }
      }
      if (sim.contains(x, y)) {
        sim.nudge(vx * 1.6, vy * 0.8)
        sim.yawV += vx * 0.012
      }
    })
    const tilt = (e) => {
      if (e.gamma !== null) sim.tiltX = Math.max(-1, Math.min(1, e.gamma / 45))
    }
    // iOS meminta izin lewat dialog, jadi di sana fitur ini dilewati
    const gyro = window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission
    if (gyro) window.addEventListener('deviceorientation', tilt)
    return () => {
      stop()
      if (gyro) window.removeEventListener('deviceorientation', tilt)
    }
  }, [sim, failed])

  const local = (e) => {
    const o = root.current.getBoundingClientRect()
    return [e.clientX - o.left, e.clientY - o.top]
  }
  const down = (e) => {
    if (e.button) return
    e.currentTarget.setPointerCapture(e.pointerId)
    gesture.current = { t: e.timeStamp, x: e.clientX, y: e.clientY, far: 0 }
    sim.grabAt(...local(e))
  }
  const move = (e) => {
    const g = gesture.current
    if (!g) return
    g.far = Math.max(g.far, Math.hypot(e.clientX - g.x, e.clientY - g.y))
    sim.moveGrab(...local(e))
  }
  const up = (e) => {
    const g = gesture.current
    if (!g) return
    gesture.current = null
    sim.release()
    if (e.type === 'pointerup' && g.far < 8 && e.timeStamp - g.t < 350) sim.flip()
  }
  const key = (e) => {
    if (e.key === 'Enter' || e.key === ' ') sim.flip()
    else if (e.key === 'ArrowLeft') sim.nudge(-900, -200)
    else if (e.key === 'ArrowRight') sim.nudge(900, -200)
    else return
    e.preventDefault()
  }

  if (failed) {
    return (
      <div className="lanyard" ref={root}>
        <StaticCard slot={slot} />
      </div>
    )
  }
  return (
    <div className="lanyard" ref={root}>
      {near && size && (
        <SceneBoundary fallback={<OnMount fn={markFailed} />}>
          <Suspense fallback={null}>
            <LanyardScene
              sim={sim}
              hit={hit}
              size={size}
              texts={texts}
              photo={idCard.photo}
              accent={accent.color}
              strapColor={onAccent ? '#242724' : accent.color}
              strapInk={onAccent ? '#ebe7dd' : '#1a1c1a'}
              running={inView && tabOn}
              onReady={markLoaded}
            />
          </Suspense>
        </SceneBoundary>
      )}
      {size && (
        <button
          type="button"
          ref={hit}
          className="lanyard__hit"
          style={{ width: size.w, height: size.h }}
          aria-label={`Kartu ID ${idCard.front.title}, ${idCard.front.lines.join(', ')}. Tekan Enter untuk membalik, panah kiri atau kanan untuk mengayun.`}
          data-cursor-label="Tarik"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onKeyDown={key}
        />
      )}
    </div>
  )
}
