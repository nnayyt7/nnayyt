import { Environment, Lightformer } from '@react-three/drei'

/** Pencahayaan studio tanpa file HDR eksternal (Lightformer). */
export default function Lights({ lime = true }) {
  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[4, 6, 5]} intensity={1.2} />
      <pointLight position={[-4, -2, 3]} intensity={lime ? 18 : 6} color={lime ? '#c6ff00' : '#ffffff'} />
      <Environment resolution={128}>
        <Lightformer intensity={2.2} position={[0, 5, -6]} scale={[12, 4, 1]} />
        <Lightformer intensity={1.4} position={[6, 0, 0]} rotation-y={-Math.PI / 2} scale={[10, 3, 1]} />
        <Lightformer
          intensity={lime ? 2.4 : 0.8}
          color={lime ? '#c6ff00' : '#ffffff'}
          position={[-6, 1, 0]}
          rotation-y={Math.PI / 2}
          scale={[10, 2, 1]}
        />
      </Environment>
    </>
  )
}
