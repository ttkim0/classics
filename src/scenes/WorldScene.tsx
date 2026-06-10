import { Component, ReactNode, Suspense, useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { SparkRenderer, SplatMesh } from '@sparkjsdev/spark';
import { Box3, Euler, Matrix4, Object3D, Quaternion, Vector3 } from 'three';
import { useGameStore, type WorldInfo } from '../state/gameStore';
import { assetUrl } from '../lib/assets';
import { AthensAgora } from './AthensAgora';

/**
 * Estimate the walkable ground height of a zone from its collider mesh, in world
 * space (after the zone transform). Finds the DOMINANT horizontal surface (the
 * largest flat ground area): a floor concentrates many points in one Y bucket,
 * while walls/cliffs spread thinly across buckets. Among the densest buckets it
 * picks the lowest, so the player stands on the main ground even when the world
 * was captured from an elevated vantage (e.g. looking down at Sparta). The 4
 * hand-tuned originals keep their manifest floorY, so this only affects the rest.
 */
function estimateFloorY(
  root: Object3D,
  transform: { position: [number, number, number]; rotation: [number, number, number]; scale: number },
): number {
  const parent = new Matrix4().compose(
    new Vector3(...transform.position),
    new Quaternion().setFromEuler(new Euler(...transform.rotation)),
    new Vector3(transform.scale, transform.scale, transform.scale),
  );
  root.updateMatrixWorld(true);
  const v = new Vector3();
  const m = new Matrix4();
  const BIN = 0.4;
  const counts = new Map<number, number>();
  let total = 0;
  root.traverse((o: any) => {
    const p = o.geometry?.attributes?.position;
    if (!p) return;
    m.multiplyMatrices(parent, o.matrixWorld);
    const step = Math.max(1, Math.floor(p.count / 8000));
    for (let k = 0; k < p.count; k += step) {
      v.fromBufferAttribute(p, k).applyMatrix4(m);
      if (Math.abs(v.x) < 35 && Math.abs(v.z) < 35) {
        const b = Math.round(v.y / BIN);
        counts.set(b, (counts.get(b) ?? 0) + 1);
        total++;
      }
    }
  });
  if (total < 40) return -1.6;
  const maxCount = Math.max(...counts.values());
  // Among buckets that are clearly major surfaces (>=45% of the densest), take
  // the lowest — that's the ground rather than a roof/terrace above it.
  const major = [...counts.entries()]
    .filter(([, c]) => c >= maxCount * 0.45)
    .map(([b]) => b)
    .sort((a, b) => a - b);
  const floor = (major[0] ?? 0) * BIN;
  return Math.max(-12, Math.min(2, floor));
}

/**
 * Renders a pre-baked World Labs world:
 *  - the Gaussian splat (the *visuals*) via Spark's SplatMesh, and
 *  - the collider mesh (the *physics*) via Rapier trimesh colliders.
 * Both share the same manifest `transform` so they stay aligned. A flat safety
 * floor underneath guarantees the player never falls out of the world even if
 * the collider mesh is missing or misaligned.
 *
 * If the selected city has no baked splat, we fall back to the blocky
 * placeholder Agora so the game is always playable.
 */

/** Spark splat renderer + the splat mesh, added straight into the R3F scene. */
function SplatWorld({ world }: { world: WorldInfo }) {
  const gl = useThree((s) => s.gl);
  const spark = useMemo(() => new SparkRenderer({ renderer: gl }), [gl]);
  const splat = useMemo(() => new SplatMesh({ url: assetUrl(world.splat) }), [world.splat]);

  useEffect(() => {
    return () => {
      // SplatMesh holds GPU buffers; release them when the world changes.
      (splat as unknown as { dispose?: () => void }).dispose?.();
    };
  }, [splat]);

  const { position, rotation, scale } = world.transform;

  return (
    <>
      <primitive object={spark} />
      <primitive object={splat} position={position} rotation={rotation} scale={scale} />
    </>
  );
}

/** Trimesh colliders generated from the World Labs collider mesh (invisible). */
function WorldCollider({ world }: { world: WorldInfo }) {
  const { scene } = useGLTF(assetUrl(world.collider as string));
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const { position, rotation, scale } = world.transform;

  return (
    <RigidBody type="fixed" colliders="trimesh" position={position} rotation={rotation} scale={scale}>
      <primitive object={cloned} visible={false} />
    </RigidBody>
  );
}

/**
 * Loads the collider mesh only to measure the floor height (it isn't rendered
 * or used for collision), then publishes it to the store. This is what lets us
 * drop in new zones with no per-zone floor tuning.
 */
function FloorProbe({ world }: { world: WorldInfo }) {
  const { scene } = useGLTF(assetUrl(world.collider as string));
  const setActiveFloorY = useGameStore((s) => s.setActiveFloorY);
  useEffect(() => {
    const y = world.floorY ?? estimateFloorY(scene, world.transform);
    setActiveFloorY(y);
  }, [scene, world, setActiveFloorY]);
  return null;
}

/** Keeps a flaky collider-mesh load from taking down the whole scene. */
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn('[WorldScene] collider mesh failed to load; using safety floor only.', err);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Whether to layer the World Labs collider mesh (walls/columns) over the flat
 * floor. It tends to snag the player on stray splat geometry — leaving it off
 * lets you roam the whole splat freely (you can pass through visual columns).
 */
const USE_MESH_COLLIDERS = false;

export function WorldScene() {
  const worlds = useGameStore((s) => s.worlds);
  const id = useGameStore((s) => s.selectedCityId);
  const activeFloorY = useGameStore((s) => s.activeFloorY);
  const world = id ? worlds[id] : null;

  if (!world) return <AthensAgora />;

  return (
    <>
      {/* Splats are pre-lit, but our NPCs/player meshes still need light. */}
      <ambientLight intensity={0.7} />
      <directionalLight position={[10, 20, 10]} intensity={0.7} castShadow shadow-mapSize={[2048, 2048]} />

      {/* Flat ground at the zone's auto-measured floor height — the player roams
          freely on this (wall colliders are off; see USE_MESH_COLLIDERS). */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[600, 0.5, 600]} position={[0, activeFloorY - 0.5, 0]} />
      </RigidBody>

      <Suspense fallback={null}>
        <SplatWorld world={world} />
      </Suspense>

      {/* Measure the floor from the collider mesh (invisible, no collision). */}
      {world.collider && (
        <Boundary>
          <Suspense fallback={null}>
            <FloorProbe world={world} />
          </Suspense>
        </Boundary>
      )}

      {USE_MESH_COLLIDERS && world.collider && (
        <Boundary>
          <Suspense fallback={null}>
            <WorldCollider world={world} />
          </Suspense>
        </Boundary>
      )}
    </>
  );
}
