import { RigidBody } from '@react-three/rapier';
import { Sky } from '@react-three/drei';

/**
 * Placeholder Athenian Agora scene.
 *
 * Phase 1 (now): blocky geometry — ground, a few columns, sun. Confirms the
 * playable loop works end-to-end.
 *
 * Phase 2 (next): swap this for a World Labs–generated scene loaded as a
 * Gaussian splat or glTF, with our physics colliders layered on top so the
 * player can free-roam within the generated bounds.
 */
export function AthensAgora() {
  const columns: [number, number][] = [
    [-6, -6], [-3, -6], [0, -6], [3, -6], [6, -6],
    [-6, 6], [-3, 6], [0, 6], [3, 6], [6, 6],
  ];

  return (
    <>
      <Sky sunPosition={[100, 20, 100]} turbidity={2} rayleigh={0.5} />
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      <RigidBody type="fixed" colliders="cuboid">
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[80, 80]} />
          <meshStandardMaterial color="#c9b58a" />
        </mesh>
      </RigidBody>

      {columns.map(([x, z], i) => (
        <RigidBody key={i} type="fixed" colliders="cuboid" position={[x, 2.5, z]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.4, 0.45, 5, 16]} />
            <meshStandardMaterial color="#eee5d0" />
          </mesh>
        </RigidBody>
      ))}
    </>
  );
}
