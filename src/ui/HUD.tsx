import { useGameStore } from '../state/gameStore';
import { stopSpeaking } from '../lib/voice';

export function HUD() {
  const cameraMode = useGameStore((s) => s.cameraMode);
  const selectedCityId = useGameStore((s) => s.selectedCityId);
  const worlds = useGameStore((s) => s.worlds);
  const voiceEnabled = useGameStore((s) => s.voiceEnabled);
  const toggleVoice = useGameStore((s) => s.toggleVoice);
  const cityName = (selectedCityId && worlds[selectedCityId]?.name) || 'the ancient world';

  return (
    <>
      <div style={{
        position: 'fixed', top: 12, left: 12,
        color: '#f5e9c8', fontFamily: 'Georgia, serif', fontSize: 13,
        textShadow: '0 1px 2px rgba(0,0,0,0.8)', pointerEvents: 'none',
      }}>
        <div>WASD move &middot; Mouse look (click to lock) &middot; Space jump &middot; V camera ({cameraMode})</div>
        <div style={{ marginTop: 4, opacity: 0.7 }}>The Call of Diogenes &mdash; {cityName}</div>
      </div>
      <button
        onClick={() => { if (voiceEnabled) stopSpeaking(); toggleVoice(); }}
        title={voiceEnabled ? 'Mute voices' : 'Unmute voices'}
        style={{
          position: 'fixed', bottom: 16, right: 16, zIndex: 40,
          padding: '8px 12px', background: 'rgba(20,14,8,0.85)', color: '#f5e9c8',
          border: '1px solid #8a6f3f', borderRadius: 6, cursor: 'pointer',
          fontFamily: 'Georgia, serif', fontSize: 14,
        }}
      >
        {voiceEnabled ? '🔊 Voice on' : '🔇 Voice off'}
      </button>
    </>
  );
}
