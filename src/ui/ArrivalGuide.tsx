import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../state/gameStore';
import { CITIES } from '../../shared/cities';
import { ZONE_HISTORY } from '../../shared/history';
import { speak, stopSpeaking } from '../lib/voice';

/**
 * The player's guide. On arriving in a zone it introduces the place — where it
 * is, its origin and significance — and lists who you can talk to here. Auto-
 * shows once per arrival (and is spoken aloud), dismissable, reopenable with G.
 */
export function ArrivalGuide() {
  const selectedCityId = useGameStore((s) => s.selectedCityId);
  const traveling = useGameStore((s) => s.traveling);
  const characters = useGameStore((s) => s.characters);
  const activeNpcId = useGameStore((s) => s.activeNpcId);
  const voiceEnabled = useGameStore((s) => s.voiceEnabled);
  const openDialogue = useGameStore((s) => s.openDialogue);

  const [open, setOpen] = useState(false);
  const shownFor = useRef<string | null>(null);

  const city = CITIES.find((c) => c.id === selectedCityId);
  const history = selectedCityId ? ZONE_HISTORY[selectedCityId] : undefined;
  const here = Object.values(characters).filter((c) => c.home === selectedCityId);

  // Auto-show + narrate once per arrival (after the travel overlay clears).
  useEffect(() => {
    if (!selectedCityId || traveling || !city) return;
    if (shownFor.current !== selectedCityId) {
      shownFor.current = selectedCityId;
      setOpen(true);
      if (voiceEnabled && history) speak(`${city.name}. ${history}`, 'guide');
    }
  }, [selectedCityId, traveling, city, history, voiceEnabled]);

  // G toggles the guide (when not mid-conversation).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyG' && !activeNpcId) {
        setOpen((o) => {
          const next = !o;
          if (!next) stopSpeaking();
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeNpcId]);

  useEffect(() => {
    if (open) document.exitPointerLock?.();
  }, [open]);

  if (activeNpcId) return null; // don't overlap with dialogue

  return (
    <>
      {/* Reopen button */}
      {!open && (
        <button
          onClick={() => {
            setOpen(true);
            if (voiceEnabled && city && history) speak(`${city.name}. ${history}`, 'guide');
          }}
          style={{
            position: 'fixed', bottom: 16, left: 230, zIndex: 40,
            padding: '8px 14px', background: 'rgba(20,14,8,0.85)', color: '#f5e9c8',
            border: '1px solid #8a6f3f', borderRadius: 6, cursor: 'pointer',
            fontFamily: 'Georgia, serif', fontSize: 14,
          }}
        >
          ℹ Guide (G)
        </button>
      )}

      {open && city && (
        <div style={{
          position: 'fixed', top: 64, left: '50%', transform: 'translateX(-50%)',
          width: 'min(640px, 92vw)', zIndex: 42,
          background: 'rgba(20,14,8,0.94)', border: '1px solid #8a6f3f', borderRadius: 10,
          padding: 20, color: '#f5e9c8', fontFamily: 'Georgia, serif',
          boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
            <div>
              <span style={{ fontSize: 22 }}>{city.name}</span>
              <span style={{ fontSize: 13, opacity: 0.6, marginLeft: 10 }}>{city.region}</span>
            </div>
            <button onClick={() => { setOpen(false); stopSpeaking(); }}
              style={{ background: 'none', border: 'none', color: '#f5e9c8', cursor: 'pointer', fontSize: 18 }}>✕</button>
          </div>
          <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, opacity: 0.5, marginBottom: 8 }}>
            Your guide
          </div>
          <p style={{ fontSize: 15, lineHeight: 1.65, marginTop: 0, marginBottom: 16 }}>{history}</p>

          <div style={{ borderTop: '1px solid rgba(138,111,63,0.5)', paddingTop: 12 }}>
            <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 8 }}>
              {here.length ? 'Here you may speak with:' : 'No notable figures are here — explore and take it in.'}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {here.map((c) => (
                <button key={c.id} onClick={() => { setOpen(false); stopSpeaking(); openDialogue(c.id); }}
                  title={c.blurb}
                  style={{
                    padding: '6px 12px', background: '#8a6f3f', color: '#1a1208', border: 'none',
                    borderRadius: 6, cursor: 'pointer', fontFamily: 'Georgia, serif', fontSize: 13, fontWeight: 600,
                  }}>
                  {c.name}
                </button>
              ))}
            </div>
          </div>
          <div style={{ fontSize: 11, opacity: 0.5, marginTop: 14 }}>Press G to dismiss · move with WASD</div>
        </div>
      )}
    </>
  );
}
