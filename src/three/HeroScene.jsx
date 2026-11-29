import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { mouse } from '../hooks/useMouse'
import { isSmallScreen } from '../hooks/useIsTouch'
import Model from './Model'
import Lights from './Lights'
import { Particles, Satellites } from './FloatingObjects'

/*
 * Titik singgah objek 3D per section. x/y dalam satuan setengah viewport
 * (-1..1), s = skala, ry = rotasi Y tambahan, sat = skala objek pendukung.
 */
const DESKTOP = {
  hero: { x: 0.5, y: 0.42, s: 0.78, ry: 0, rx: 0, sat: 0 },
  proyek: { x: 0.08, y: 0.6, s: 0.36, ry: Math.PI, rx: 0.4, sat: 0 },
  pengalaman: { x: 0.8, y: 0.45, s: 0.45, ry: Math.PI * 1.6, rx: -0.2, sat: 0 },
  penghargaan: { x: -0.7, y: -0.35, s: 0.5, ry: Math.PI * 2.1, rx: 0.3, sat: 0.2 },
  skill: { x: -0.47, y: -0.02, s: 0.62, ry: Math.PI * 2.6, rx: 0.1, sat: 0.7 },
  galeri: { x: 0.7, y: 1.6, s: 0.3, ry: Math.PI * 3.2, rx: 0.6, sat: 0 },
  kontak: { x: 0.6, y: 1.4, s: 0.0001, ry: Math.PI * 3.6, rx: 0.6, sat: 0 },
}
const MOBILE = {
  hero: { x: 0.62, y: 0.8, s: 0.3, ry: 0, rx: 0, sat: 0 },
  proyek: { x: 0.85, y: 0.9, s: 0.2, ry: Math.PI, rx: 0.4, sat: 0 },
  pengalaman: { x: 0.85, y: -0.85, s: 0.2, ry: Math.PI * 1.6, rx: -0.2, sat: 0 },
  penghargaan: { x: 0.85, y: -0.85, s: 0.2, ry: Math.PI * 2.1, rx: 0.3, sat: 0 },
  skill: { x: 0, y: 0.5, s: 0.45, ry: Math.PI * 2.6, rx: 0.1, sat: 0.45 },
  galeri: { x: 0.6, y: 1.1, s: 0.25, ry: Math.PI * 3.2, rx: 0.6, sat: 0 },
  kontak: { x: 0.6, y: 1.4, s: 0.0001, ry: Math.PI * 3.6, rx: 0.6, sat: 0 },
}
const ORDER = ['hero', 'proyek', 'pengalaman', 'penghargaan', 'skill', 'galeri', 'kontak']

function Rig({ proxy, reduced, small }) {
  const core = useRef()
  const sats = useRef()
  const particles = useRef()
  const { viewport } = useThree()
  const spin = useRef(0)
  const tilt = useRef({ x: 0, y: 0 })
  const target = useRef(new THREE.Vector3())

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const p = proxy.current
    const k = reduced ? 1 : 1 - Math.exp(-dt * 3.2) // lerp yang tak tergantung FPS
    target.current.set((p.x * viewport.width) / 2, (p.y * viewport.height) / 2, 0)

    if (!reduced) {
      spin.current += dt * 0.22
      tilt.current.x += (mouse.ny * 0.25 - tilt.current.x) * (1 - Math.exp(-dt * 2.5))
      tilt.current.y += (mouse.nx * 0.35 - tilt.current.y) * (1 - Math.exp(-dt * 2.5))
    }
    const g = core.current
    g.position.lerp(target.current, k)
    const s = THREE.MathUtils.lerp(g.scale.x, p.s * (small ? 0.9 : 1.15), k)
    g.scale.setScalar(Math.max(s, 0.0001))
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, p.ry + spin.current + tilt.current.y, k)
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, p.rx + tilt.current.x + 0.35, k)

    const sg = sats.current
    sg.position.copy(g.position)
    const ss = THREE.MathUtils.lerp(sg.scale.x, Math.max(p.sat, 0.0001), k)
    sg.scale.setScalar(ss)
    sg.visible = ss > 0.01
    sg.rotation.y = -spin.current * 0.6

    if (particles.current && !reduced) {
      particles.current.position.x = -mouse.nx * 0.4
      particles.current.position.y = mouse.ny * 0.3 + p.progress * 3
    }
  })

  return (
    <>
      <group ref={particles}>
        <Particles count={small ? 220 : 700} />
      </group>
      <group ref={core} scale={0.0001}>
        <Model />
      </group>
      <group ref={sats} scale={0.0001}>
        <Satellites spread={1.25} />
      </group>
    </>
  )
}

export default function HeroScene({ reduced }) {
  const wrap = useRef(null)
  const small = isSmallScreen()
  const points = small ? MOBILE : DESKTOP
  const proxy = useRef({ ...points.hero, progress: 0 })
  const [visible, setVisible] = useState(true) // tab aktif
  const [active, setActive] = useState(true) // objek masih tampil (belum di section kontak)

  // Pause render saat tab tidak aktif
  useEffect(() => {
    const on = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [])

  // Timeline scrub: objek berpindah mulus antar section
  useLayoutEffect(() => {
    if (reduced) return
    const p = proxy.current
    const ctx = gsap.context(() => {
      ORDER.slice(1).forEach((id, i) => {
        const el = document.getElementById(id)
        if (!el) return
        gsap.fromTo(
          p,
          { ...points[ORDER[i]] },
          {
            ...points[id],
            ease: 'power1.inOut',
            immediateRender: false,
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 25%', scrub: 1 },
          },
        )
      })
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => (p.progress = self.progress),
      })
      const contact = document.getElementById('kontak')
      if (contact) {
        ScrollTrigger.create({
          trigger: contact,
          start: 'top 10%',
          onEnter: () => setActive(false),
          onLeaveBack: () => setActive(true),
        })
      }
    })
    return () => ctx.revert()
  }, [reduced, points])

  return (
    <div ref={wrap} className={`scene ${reduced ? 'scene--static' : ''}`} aria-hidden="true">
      <Canvas
        dpr={small ? [1, 1.5] : [1, 2]}
        frameloop={visible && active ? (reduced ? 'demand' : 'always') : 'never'}
        camera={{ position: [0, 0, 8], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <Lights />
        <Rig proxy={proxy} reduced={reduced} small={small} />
      </Canvas>
    </div>
  )
}
