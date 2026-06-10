import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, Html } from '@react-three/drei';
import { Box3, Group, Mesh, SRGBColorSpace, Vector3 } from 'three';
import { useGameStore, type CharInfo } from '../state/gameStore';

const INTERACT_RADIUS = 3.5;

/**
 * A real 3D NPC: loads the trellis-baked GLB, auto-fits it so its feet rest on
 * the world floor at the target height, turns to face the player, idles with a
 * gentle bob, and opens Claude dialogue on proximity (E) or click.
 */
export function Npc({ char, floorY }: { char: CharInfo; floorY: number }) {
  const { scene } = useGLTF(char.model);
  // Clone and normalize materials. Trellis meshes often export with high
  // metalness and no environment map, which renders them as solid BLACK
  // silhouettes (no light to reflect). Force matte PBR so the baked texture is
  // lit by our ambient + directional lights, and fix texture colour space.
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats as any[]) {
        if (!m) continue;
        if ('metalness' in m) m.metalness = 0; // <- kills the black metallic look
        if ('roughness' in m) m.roughness = Math.max(m.roughness ?? 1, 0.7);
        if (m.map) m.map.colorSpace = SRGBColorSpace;
        // Some trellis meshes bake the colour into an emissive map only; show it.
        if (m.emissiveMap && !m.map && m.emissive) m.emissive.setScalar(1);
        m.needsUpdate = true;
      }
    });
    return c;
  }, [scene]);
  const group = useRef<Group>(null);

  const openDialogue = useGameStore((s) => s.openDialogue);
  const activeNpcId = useGameStore((s) => s.activeNpcId);

  const [gx, gz] = char.ground;
  const baseY = floorY + char.yOffset;

  // Auto-fit: scale the mesh to a real human height and recenter so its
  // horizontal centre is at the origin and its feet sit at baseY. Capping the
  // height keeps everyone human-sized regardless of the raw mesh proportions.
  const HUMAN_HEIGHT = 1.8;
  const fit = useMemo(() => {
    const box = new Box3().setFromObject(cloned);
    const size = new Vector3();
    const center = new Vector3();
    box.getSize(size);
    box.getCenter(center);
    const s = size.y > 0 ? HUMAN_HEIGHT / size.y : 1;
    return { s, boxMinY: box.min.y, center };
  }, [cloned]);
  const topY = HUMAN_HEIGHT;

  useFrame(({ camera, clock }) => {
    const g = group.current;
    if (!g) return;
    const dx = camera.position.x - gx;
    const dz = camera.position.z - gz;
    // Face the player (yaw only).
    g.rotation.y = Math.atan2(dx, dz) + char.faceOffset;
    // Idle bob.
    g.position.y = baseY + Math.sin(clock.elapsedTime * 1.4 + gx) * 0.03;
    // Proximity → allow E-to-talk.
    if (activeNpcId !== char.id && Math.hypot(dx, dz) < INTERACT_RADIUS) {
      const keys = (window as any).__keysPressed as Set<string> | undefined;
      if (keys?.has('KeyE')) openDialogue(char.id);
    }
  });

  return (
    <group ref={group} position={[gx, baseY, gz]}>
      <primitive
        object={cloned}
        scale={fit.s}
        position={[-fit.center.x * fit.s, -fit.boxMinY * fit.s, -fit.center.z * fit.s]}
      />
      <Html position={[0, topY + 0.45, 0]} center distanceFactor={12}>
        <div
          onClick={() => openDialogue(char.id)}
          style={{
            background: 'rgba(0,0,0,0.6)', color: '#f5e9c8', padding: '4px 10px',
            borderRadius: 4, fontFamily: 'Georgia, serif', fontSize: 13, whiteSpace: 'nowrap',
            cursor: 'pointer', userSelect: 'none', border: '1px solid #8a6f3f',
          }}
        >
          {char.name} — press E or click
        </div>
      </Html>
    </group>
  );
}
