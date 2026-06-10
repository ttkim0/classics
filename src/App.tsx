import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { Suspense } from 'react';
import { WorldScene } from './scenes/WorldScene';
import { Player } from './characters/Player';
import { Npcs } from './characters/Npcs';
import { HUD } from './ui/HUD';
import { DialogueBox } from './ui/DialogueBox';
import { FaceCaptureGate } from './ui/FaceCapture';
import { CitySelect } from './ui/CitySelect';
import { SkinSelect } from './ui/SkinSelect';
import { AvatarCard } from './ui/AvatarCard';
import { TravelControls } from './ui/Travel';
import { ArrivalGuide } from './ui/ArrivalGuide';
import { useGameStore } from './state/gameStore';

export function App() {
  const phase = useGameStore((s) => s.phase);
  const selectedCityId = useGameStore((s) => s.selectedCityId);

  return (
    <>
      {phase === 'face-capture' && <FaceCaptureGate />}
      {phase === 'city-select' && <CitySelect />}
      {phase === 'skin-select' && <SkinSelect />}
      {phase === 'playing' && (
        <>
          <Canvas
            shadows
            camera={{ fov: 70, near: 0.1, far: 1000, position: [0, 1.7, 5] }}
            onCreated={({ scene, camera, gl }) => {
              (window as any).__three = { scene, camera, gl };
            }}
          >
            <Suspense fallback={null}>
              {/* Keying by zone remounts the scene on travel, respawning the
                  player and reloading NPCs/splat for the new zone. */}
              <Physics key={selectedCityId ?? 'none'} gravity={[0, -9.81, 0]}>
                <WorldScene />
                <Player />
                <Npcs />
              </Physics>
            </Suspense>
          </Canvas>
          <HUD />
          <AvatarCard />
          <TravelControls />
          <ArrivalGuide />
          <DialogueBox />
        </>
      )}
    </>
  );
}
