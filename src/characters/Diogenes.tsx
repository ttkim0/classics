import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { RigidBody } from '@react-three/rapier';
import { Vector3, type Mesh } from 'three';
import { useGameStore } from '../state/gameStore';

const NPC_ID = 'diogenes';
const INTERACT_RADIUS = 2.5;

interface Props {
  position: [number, number, number];
}

export function Diogenes({ position }: Props) {
  const meshRef = useRef<Mesh>(null);
  const promptedRef = useRef(false);
  const activeNpcId = useGameStore((s) => s.activeNpcId);
  const openDialogue = useGameStore((s) => s.openDialogue);

  useFrame(({ camera }) => {
    if (!meshRef.current) return;
    const npcPos = new Vector3(...position);
    const distance = camera.position.distanceTo(npcPos);
    const isClose = distance < INTERACT_RADIUS;

    if (isClose && !promptedRef.current && activeNpcId !== NPC_ID) {
      promptedRef.current = true;
    } else if (!isClose) {
      promptedRef.current = false;
    }
  });

  return (
    <RigidBody type="fixed" colliders="cuboid" position={position}>
      <mesh ref={meshRef} castShadow>
        <cylinderGeometry args={[0.6, 0.7, 1.2, 12]} />
        <meshStandardMaterial color="#6b3a1f" />
      </mesh>
      <mesh position={[0, 1.2, 0]} castShadow>
        <sphereGeometry args={[0.35, 16, 16]} />
        <meshStandardMaterial color="#d9bfa1" />
      </mesh>
      <Html position={[0, 2, 0]} center distanceFactor={8}>
        <div style={{
          background: 'rgba(0,0,0,0.6)',
          color: '#f5e9c8',
          padding: '4px 8px',
          borderRadius: 4,
          fontFamily: 'Georgia, serif',
          fontSize: 12,
          whiteSpace: 'nowrap',
          cursor: 'pointer',
          userSelect: 'none',
        }} onClick={() => openDialogue(NPC_ID)}>
          Diogenes — press E or click to speak
        </div>
      </Html>
      <ProximityKeyHandler npcId={NPC_ID} position={position} radius={INTERACT_RADIUS} />
    </RigidBody>
  );
}

function ProximityKeyHandler({
  npcId,
  position,
  radius,
}: {
  npcId: string;
  position: [number, number, number];
  radius: number;
}) {
  const openDialogue = useGameStore((s) => s.openDialogue);
  useFrame(({ camera }) => {
    const npcPos = new Vector3(...position);
    const isClose = camera.position.distanceTo(npcPos) < radius;
    if (!isClose) return;
    const pressE = (window as any).__keysPressed?.has('KeyE');
    if (pressE) openDialogue(npcId);
  });
  return null;
}
