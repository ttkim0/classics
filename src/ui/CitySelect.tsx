import { useEffect } from 'react';
import { useGameStore } from '../state/gameStore';
import { CITIES } from '../../shared/cities';

const ERAS = [
  { era: 'greece' as const, title: 'Ancient Greece', blurb: 'Walk the Agora, climb the Acropolis, sail to Sounion — among philosophers and heroes.' },
  { era: 'rome' as const, title: 'Ancient Rome', blurb: 'Stand in the Forum at the height of the Empire, amid emperors and legions.' },
];

/**
 * The "choose Greece or Rome" gate. Picking an era drops you into that era's
 * start zone; from there the in-game Travel menu moves you between its zones.
 */
export function CitySelect() {
  const worlds = useGameStore((s) => s.worlds);
  const worldsLoaded = useGameStore((s) => s.worldsLoaded);
  const loadWorlds = useGameStore((s) => s.loadWorlds);
  const selectCity = useGameStore((s) => s.selectCity);

  useEffect(() => {
    loadWorlds();
  }, [loadWorlds]);

  return (
    <div style={{
      position: 'fixed', inset: 0, overflowY: 'auto',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(ellipse at center, #2a1a08 0%, #000 100%)',
      color: '#f5e9c8', fontFamily: 'Georgia, serif', padding: 24,
    }}>
      <h1 style={{ fontSize: 34, margin: '0 0 4px', letterSpacing: 2 }}>Choose your world</h1>
      <p style={{ opacity: 0.7, marginTop: 0, marginBottom: 28 }}>
        Where will the cynic's call take you?
      </p>

      {!worldsLoaded && <p style={{ opacity: 0.7 }}>Consulting the oracle…</p>}

      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', justifyContent: 'center' }}>
        {ERAS.map(({ era, title, blurb }) => {
          const start = CITIES.find((c) => c.era === era && c.start);
          const startWorld = start ? worlds[start.id] : undefined;
          const ready = !!startWorld;
          const zoneCount = CITIES.filter((c) => c.era === era && worlds[c.id]).length;
          return (
            <button
              key={era}
              disabled={!ready}
              onClick={() => start && ready && selectCity(start.id)}
              style={{
                width: 360, textAlign: 'left', cursor: ready ? 'pointer' : 'not-allowed',
                background: 'rgba(20,14,8,0.85)', color: '#f5e9c8',
                border: '1px solid #8a6f3f', borderRadius: 10, overflow: 'hidden',
                padding: 0, fontFamily: 'Georgia, serif', opacity: ready ? 1 : 0.5,
                boxShadow: '0 8px 24px rgba(0,0,0,0.5)', transition: 'transform .12s',
              }}
              onMouseEnter={(e) => ready && (e.currentTarget.style.transform = 'translateY(-4px)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'none')}
            >
              <div style={{
                height: 200, background: '#000',
                backgroundImage: startWorld?.thumbnail ? `url(${startWorld.thumbnail})` : undefined,
                backgroundSize: 'cover', backgroundPosition: 'center',
                display: 'flex', alignItems: 'flex-end',
              }}>
                {ready && zoneCount > 0 && (
                  <span style={{
                    margin: 12, padding: '2px 10px', borderRadius: 999, fontSize: 12, letterSpacing: 1,
                    background: 'rgba(0,0,0,0.6)', border: '1px solid #8a6f3f',
                  }}>{zoneCount} {zoneCount === 1 ? 'zone' : 'zones'}</span>
                )}
              </div>
              <div style={{ padding: 16 }}>
                <div style={{ fontSize: 24, marginBottom: 6 }}>{title}</div>
                <div style={{ fontSize: 13, opacity: 0.8, lineHeight: 1.5 }}>
                  {ready ? blurb : 'Not yet forged — run the prebake for this era.'}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
