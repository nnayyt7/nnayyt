import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { mouse } from '../hooks/useMouse'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import Lights from './Lights'
import { Satellites } from './FloatingObjects'
import { CoreObject } from './Model'

function Group() {
  const ref = useRef()
  const reduced = prefersReducedMotion()
  useFrame((_, dt) => {
    const g = ref.current
    if (reduced) return
    g.rotation.y += dt * 0.25
    g.rotation.x += (mouse.ny * 0.3 - g.rotation.x) * Math.min(dt * 2, 1)
    g.position.x += (mouse.nx * 0.3 - g.position.x) * Math.min(dt * 2, 1)
  })
  return (
    <group ref={ref}>
      <group scale={0.85}>
        <CoreObject />
      </group>
      <Satellites spread={0.85} />
    </group>
  )
}

/** Scene kecil untuk blok kontak. Render dihentikan saat di luar layar. */
export default function MiniScene() {
  const wrap = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '100px' })
    io.observe(wrap.current)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrap} style={{ position: 'absolute', inset: 0 }}>
      <Canvas
        dpr={[1, 1.75]}
        frameloop={inView ? 'always' : 'never'}
        camera={{ position: [0, 0, 7], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Lights lime={false} />
        <Group />
      </Canvas>
    </div>
  )
}
