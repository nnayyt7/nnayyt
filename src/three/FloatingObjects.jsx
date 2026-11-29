import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'

const LIME = '#c6ff00'

const glossy = (color = '#0d0d0d') => (
  <meshPhysicalMaterial color={color} metalness={0.5} roughness={0.2} clearcoat={1} clearcoatRoughness={0.1} />
)

/** 3 objek kecil pendukung (oktahedron, torus, bola) yang melayang. */
export function Satellites({ dark = true, spread = 1 }) {
  return (
    <group>
      <Float speed={1.6} rotationIntensity={1.2} floatIntensity={1.4}>
        <mesh position={[-2.2 * spread, 1.1 * spread, -0.5]} scale={0.42}>
          <octahedronGeometry args={[1, 0]} />
          {dark ? glossy() : <meshStandardMaterial color={LIME} />}
        </mesh>
      </Float>
      <Float speed={1.2} rotationIntensity={1.6} floatIntensity={1.1}>
        <mesh position={[2.1 * spread, -0.9 * spread, 0.2]} scale={0.38}>
          <torusGeometry args={[1, 0.36, 24, 64]} />
          {glossy(dark ? '#0d0d0d' : '#111')}
        </mesh>
      </Float>
      <Float speed={2} rotationIntensity={0.6} floatIntensity={1.8}>
        <mesh position={[1.4 * spread, 1.7 * spread, -1]} scale={0.2}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial color={LIME} emissive={LIME} emissiveIntensity={0.4} />
        </mesh>
      </Float>
    </group>
  )
}

/** Partikel lime; jumlah dibatasi (lebih sedikit di HP). */
export function Particles({ count = 700, radius = 9 }) {
  const ref = useRef()
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = radius * Math.cbrt(Math.random())
      const th = Math.random() * Math.PI * 2
      const ph = Math.acos(2 * Math.random() - 1)
      a[i * 3] = r * Math.sin(ph) * Math.cos(th)
      a[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.7
      a[i * 3 + 2] = r * Math.cos(ph) - 2
    }
    return a
  }, [count, radius])
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return g
  }, [positions])

  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.02
  })

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color={LIME} size={0.035} sizeAttenuation transparent opacity={0.7} depthWrite={false} />
    </points>
  )
}
