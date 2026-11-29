import { Suspense, useMemo } from 'react'
import { RoundedBox, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { model3d } from '../data/content'

const LIME = '#c6ff00'

/** Objek prosedural utama: kubus hitam glossy + cangkang wireframe lime + cincin orbit. */
export function CoreObject() {
  const wire = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.55, 1)), [])
  return (
    <group>
      <RoundedBox args={[1.3, 1.3, 1.3]} radius={0.16} smoothness={5}>
        <meshPhysicalMaterial color="#141414" metalness={0.6} roughness={0.22} clearcoat={1} clearcoatRoughness={0.08} />
      </RoundedBox>
      <lineSegments geometry={wire}>
        <lineBasicMaterial color={LIME} transparent opacity={0.55} />
      </lineSegments>
      <mesh rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[2.05, 0.012, 8, 160]} />
        <meshBasicMaterial color={LIME} transparent opacity={0.8} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.18, 24, 24]} />
        <meshBasicMaterial color={LIME} />
      </mesh>
    </group>
  )
}

function GLTFModel({ url }) {
  const { scene } = useGLTF(url)
  return <primitive object={scene} />
}

/** Memakai GLB dari content.js jika ada, kalau tidak objek prosedural. */
export default function Model() {
  if (!model3d.url) return <CoreObject />
  return (
    <Suspense fallback={<CoreObject />}>
      <GLTFModel url={model3d.url} />
    </Suspense>
  )
}
