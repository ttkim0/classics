import { useRef, useEffect, Suspense } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CapsuleCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier';
import { Billboard, useTexture } from '@react-three/drei';
import { Vector3 } from 'three';
import { useGameStore } from '../state/gameStore';
import { useKeyboard } from '../controls/useKeyboard';
import { useMouseLook } from '../controls/useMouseLook';

/** The player's generated avatar rendered as a camera-facing billboard sprite. */
function AvatarBillboard({ url }: { url: string }) {
  const tex = useTexture(url);
  return (
    <Billboard position={[0, 0.05, 0]}>
      <mesh>
        <planeGeometry args={[1.3, 1.9]} />
        <meshBasicMaterial map={tex} transparent alphaTest={0.2} toneMapped={false} />
      </mesh>
    </Billboard>
  );
}

const SPEED = 4;
const JUMP_IMPULSE = 5;

export function Player() {
  const body = useRef<RapierRigidBody>(null);
  const keys = useKeyboard();
  const yaw = useMouseLook();
  const { camera } = useThree();
  const cameraMode = useGameStore((s) => s.cameraMode);
  const toggleCameraMode = useGameStore((s) => s.toggleCameraMode);
  const selectedCityId = useGameStore((s) => s.selectedCityId);
  const worlds = useGameStore((s) => s.worlds);
  const spawn = (selectedCityId && worlds[selectedCityId]?.spawn) || [0, 2, 5];
  const avatarBody = useGameStore((s) => s.avatarCutoutUrl || s.avatarUrl);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyV') toggleCameraMode();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleCameraMode]);

  useFrame(() => {
    if (!body.current) return;
    const lin = body.current.linvel();

    const forward = new Vector3(-Math.sin(yaw.current), 0, -Math.cos(yaw.current));
    const right = new Vector3(Math.cos(yaw.current), 0, -Math.sin(yaw.current));
    const move = new Vector3();
    if (keys.current.has('KeyW')) move.add(forward);
    if (keys.current.has('KeyS')) move.sub(forward);
    if (keys.current.has('KeyD')) move.add(right);
    if (keys.current.has('KeyA')) move.sub(right);
    if (move.lengthSq() > 0) move.normalize().multiplyScalar(SPEED);

    body.current.setLinvel({ x: move.x, y: lin.y, z: move.z }, true);

    if (keys.current.has('Space') && Math.abs(lin.y) < 0.05) {
      body.current.applyImpulse({ x: 0, y: JUMP_IMPULSE, z: 0 }, true);
    }

    const t = body.current.translation();
    if (cameraMode === 'first') {
      camera.position.set(t.x, t.y + 0.6, t.z);
    } else {
      const back = new Vector3(Math.sin(yaw.current), 0, Math.cos(yaw.current)).multiplyScalar(3);
      camera.position.set(t.x + back.x, t.y + 1.5, t.z + back.z);
    }
    camera.rotation.set(0, yaw.current, 0);
  });

  return (
    <RigidBody
      ref={body}
      colliders={false}
      mass={1}
      position={spawn}
      enabledRotations={[false, false, false]}
    >
      <CapsuleCollider args={[0.5, 0.4]} />
      {cameraMode === 'third' &&
        (avatarBody ? (
          <Suspense
            fallback={
              <mesh castShadow>
                <capsuleGeometry args={[0.4, 1, 8, 16]} />
                <meshStandardMaterial color="#8c5a3c" />
              </mesh>
            }
          >
            <AvatarBillboard url={avatarBody} />
          </Suspense>
        ) : (
          <mesh castShadow>
            <capsuleGeometry args={[0.4, 1, 8, 16]} />
            <meshStandardMaterial color="#8c5a3c" />
          </mesh>
        ))}
    </RigidBody>
  );
}
