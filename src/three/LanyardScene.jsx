import { useEffect, useMemo, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { drawBack, drawFront, drawShadow, drawStrap, loadCardAssets } from './cardArt'
import Lights from './Lights'

const UNIT = 100 // 100 piksel = 1 satuan dunia, jadi posisi fisika bisa langsung dipakai
const FOV = 24
const SAMPLES = 72

/** Persegi membulat berpusat di 0,0 dengan lubang pengait di atas. */
function cardShape(w, h) {
  const r = w * 0.07
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0)
  s.lineTo(x + w, y + h - r)
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2)
  s.lineTo(x + r, y + h)
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI)
  s.lineTo(x, y + r)
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5)
  const hole = new THREE.Path()
  const hw = w * 0.075
  const hr = w * 0.022
  const hy = h / 2 - h * 0.048
  hole.moveTo(-hw, hy - hr)
  hole.lineTo(hw, hy - hr)
  hole.absarc(hw, hy, hr, -Math.PI / 2, Math.PI / 2)
  hole.lineTo(-hw, hy + hr)
  hole.absarc(-hw, hy, hr, Math.PI / 2, Math.PI * 1.5)
  s.holes.push(hole)
  return s
}

function faceGeometry(shape, w, h) {
  const g = new THREE.ShapeGeometry(shape, 12)
  const p = g.attributes.position
  const uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5)
  return g
}

/** Pita tali: strip segitiga yang titiknya ditulis ulang tiap frame. */
function strapGeometry() {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SAMPLES * 6), 3))
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(SAMPLES * 6), 3))
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(SAMPLES * 4), 2))
  const idx = []
  for (let i = 0; i < SAMPLES - 1; i++) {
    const a = i * 2
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
  }
  g.setIndex(idx)
  return g
}

const tmp = new THREE.Vector3()
const tan = new THREE.Vector3()

function Rig({ sim, hit, size, texts, accent, strapColor, strapInk, img }) {
  const { camera, size: view } = useThree()
  const w = size.w / UNIT
  const h = size.h / UNIT
  const depth = 0.045
  const strapW = Math.max(size.w * 0.1, 20) / UNIT

  const geo = useMemo(() => {
    const shape = cardShape(w, h)
    const body = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.012,
      bevelSegments: 2,
      curveSegments: 12,
    })
    body.translate(0, 0, -depth / 2)
    return { body, face: faceGeometry(shape, w, h) }
  }, [w, h])
  const straps = useMemo(() => [strapGeometry(), strapGeometry()], [])
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3(sim.rope.map(() => new THREE.Vector3()), false, 'centripetal'),
    [sim],
  )
  const maps = useMemo(
    () => ({
      front: drawFront({ img, accent, ...texts.front }),
      back: drawBack({ color: strapColor, ink: strapInk, ...texts.back }),
      strap: drawStrap({ color: strapColor, ink: strapInk, words: texts.strap }),
    }),
    [img, accent, strapColor, strapInk, texts],
  )
  const shadow = useMemo(drawShadow, [])

  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo])
  useEffect(() => () => Object.values(maps).forEach((t) => t.dispose()), [maps])
  useEffect(
    () => () => {
      straps.forEach((g) => g.dispose())
      shadow.dispose()
    },
    [straps, shadow],
  )

  // kamera diatur agar bidang z=0 tepat sebesar kanvas dalam piksel
  useEffect(() => {
    camera.position.set(0, 0, view.height / UNIT / 2 / Math.tan((FOV * Math.PI) / 360))
    camera.updateProjectionMatrix()
  }, [camera, view.height])

  const refs = useMemo(() => ({ card: null, spin: null, shade: null }), [])

  useFrame((_, dt) => {
    sim.advance(dt)
    const X = (x) => (x - view.width / 2) / UNIT
    const Y = (y) => (view.height / 2 - y) / UNIT
    const { cx, cy, angle } = sim.pose()

    refs.card.position.set(X(cx), Y(cy), 0)
    refs.card.rotation.z = -angle
    refs.spin.rotation.set(sim.pitch, sim.yaw, 0)
    refs.shade.position.set(X(cx) + 0.12, Y(cy) - 0.22, -0.9)
    refs.shade.rotation.z = -angle
    refs.shade.scale.x = Math.max(Math.abs(Math.cos(sim.yaw)), 0.12)
    if (hit.current) {
      hit.current.style.transform = `translate3d(${cx - size.w / 2}px, ${cy - size.h / 2}px, 0) rotate(${angle}rad)`
    }

    sim.rope.forEach((n, i) => curve.points[i].set(X(n.x), Y(n.y), 0))
    // dua helai tali: renggang di leher, menyatu di penjepit
    straps.forEach((g, side) => {
      const pos = g.attributes.position
      const nor = g.attributes.normal
      const uv = g.attributes.uv
      const sign = side ? 1 : -1
      const repeat = sim.length / UNIT / (strapW * 16)
      for (let i = 0; i < SAMPLES; i++) {
        const t = i / (SAMPLES - 1)
        curve.getPoint(t, tmp)
        curve.getTangent(t, tan)
        const gap = sign * strapW * 1.5 * (1 - t) ** 1.4
        const twist = sim.yaw * 0.12 * t * t + sign * 0.35 * (1 - t)
        const c = Math.cos(twist) * strapW * 0.5
        const z = Math.sin(twist) * strapW * 0.5
        const nx = -tan.y
        const ny = tan.x
        const bx = tmp.x + nx * gap
        const by = tmp.y + ny * gap
        const bz = -0.08 + side * 0.03
        pos.setXYZ(i * 2, bx - nx * c, by - ny * c, bz - z)
        pos.setXYZ(i * 2 + 1, bx + nx * c, by + ny * c, bz + z)
        const n = Math.cos(twist)
        nor.setXYZ(i * 2, -nx * Math.sin(twist), -ny * Math.sin(twist), n)
        nor.setXYZ(i * 2 + 1, -nx * Math.sin(twist), -ny * Math.sin(twist), n)
        uv.setXY(i * 2, t * repeat, 0)
        uv.setXY(i * 2 + 1, t * repeat, 1)
      }
      pos.needsUpdate = nor.needsUpdate = uv.needsUpdate = true
    })
  })

  const face = (map) => (
    <meshPhysicalMaterial map={map} roughness={0.55} clearcoat={0.35} clearcoatRoughness={0.25} envMapIntensity={0.35} />
  )
  const metal = <meshStandardMaterial color="#d6d3ca" metalness={0.45} roughness={0.32} envMapIntensity={0.9} />
  const clipY = h / 2 + sim.clip * h

  return (
    <>
      {straps.map((g, i) => (
        <mesh key={i} geometry={g} frustumCulled={false}>
          <meshStandardMaterial map={maps.strap} side={THREE.DoubleSide} roughness={0.9} envMapIntensity={0.2} color={i ? '#fff' : '#c4c4c4'} />
        </mesh>
      ))}
      <mesh ref={(m) => (refs.shade = m)}>
        <planeGeometry args={[w * 1.5, h * 1.28]} />
        <meshBasicMaterial map={shadow} transparent opacity={0.34} depthWrite={false} />
      </mesh>
      <group ref={(m) => (refs.card = m)}>
        {/* penjepit logam */}
        <mesh position={[0, clipY, -0.03]}>
          <boxGeometry args={[strapW * 1.12, strapW * 0.62, 0.1]} />
          {metal}
        </mesh>
        <mesh position={[0, clipY - strapW * 0.55, -0.03]}>
          <cylinderGeometry args={[strapW * 0.16, strapW * 0.2, strapW * 0.6, 20]} />
          {metal}
        </mesh>
        <mesh position={[0, (clipY - strapW * 0.8 + h / 2 - h * 0.048) / 2, 0]} scale={[0.62, 1, 1]}>
          <torusGeometry args={[(clipY - strapW * 0.8 - h / 2 + h * 0.048) / 2, strapW * 0.085, 12, 40]} />
          {metal}
        </mesh>
        <group ref={(m) => (refs.spin = m)}>
          <mesh geometry={geo.body}>
            <meshStandardMaterial color="#d9d4c8" roughness={0.5} />
          </mesh>
          <mesh geometry={geo.face} position={[0, 0, depth / 2 + 0.014]}>
            {face(maps.front)}
          </mesh>
          <mesh geometry={geo.face} position={[0, 0, -depth / 2 - 0.014]} rotation={[0, Math.PI, 0]}>
            {face(maps.back)}
          </mesh>
        </group>
      </group>
    </>
  )
}

export default function LanyardScene({ running, onReady, texts, photo, ...rest }) {
  const [img, setImg] = useState(undefined)

  useEffect(() => {
    let alive = true
    loadCardAssets(photo).then((i) => alive && setImg(i))
    return () => {
      alive = false
    }
  }, [photo])
  const loaded = img !== undefined
  useEffect(() => {
    if (loaded) onReady()
  }, [loaded, onReady])

  return (
    <Canvas
      flat
      dpr={[1, 2]}
      frameloop={running ? 'always' : 'never'}
      camera={{ fov: FOV, position: [0, 0, 20], near: 0.1, far: 200 }}
      gl={{ antialias: true, alpha: true }}
      style={{ pointerEvents: 'none' }}
    >
      <Lights />
      {loaded && <Rig img={img} texts={texts} {...rest} />}
    </Canvas>
  )
}
