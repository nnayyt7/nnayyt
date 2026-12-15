import { Environment, Lightformer } from '@react-three/drei'

/** Cahaya studio lembut tanpa file HDR eksternal. */
export default function Lights() {
  return (
    <>
      <ambientLight intensity={1.5} />
      <directionalLight position={[3, 6, 8]} intensity={1.4} color="#fff6e8" />
      <Environment resolution={128}>
        <Lightformer intensity={1.6} position={[0, 6, 4]} rotation-x={Math.PI / 2} scale={[10, 4, 1]} color="#fff3e0" />
        <Lightformer intensity={1.1} position={[-6, 1, 3]} rotation-y={Math.PI / 2} scale={[3, 8, 1]} />
        <Lightformer intensity={0.7} position={[6, 0, 3]} rotation-y={-Math.PI / 2} scale={[2, 8, 1]} />
      </Environment>
    </>
  )
}
