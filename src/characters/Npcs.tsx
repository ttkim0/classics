import { Suspense, useEffect } from 'react';
import { useGameStore } from '../state/gameStore';
import { Npc } from './Npc';

/** Loads the character manifest and places every NPC whose home is the current city. */
export function Npcs() {
  const characters = useGameStore((s) => s.characters);
  const loadCharacters = useGameStore((s) => s.loadCharacters);
  const selectedCityId = useGameStore((s) => s.selectedCityId);
  const floorY = useGameStore((s) => s.activeFloorY);

  useEffect(() => {
    loadCharacters();
  }, [loadCharacters]);

  const here = Object.values(characters).filter((c) => c.home === selectedCityId);

  return (
    <>
      {here.map((c) => (
        <Suspense key={c.id} fallback={null}>
          <Npc char={c} floorY={floorY} />
        </Suspense>
      ))}
    </>
  );
}
