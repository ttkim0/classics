import { useGameStore } from '../state/gameStore';
import { skinsForEra, getSkin } from '../../shared/skins';

/**
 * "Choose your guise" — pick an era-appropriate outfit. fal.ai (flux-pulid)
 * then renders the player's own captured face wearing that garb; the result
 * becomes their in-game character card and 3rd-person body.
 */
export function SkinSelect() {
  const selectedCityId = useGameStore((s) => s.selectedCityId);
  const worlds = useGameStore((s) => s.worlds);
  const selectedSkinId = useGameStore((s) => s.selectedSkinId);
  const avatarUrl = useGameStore((s) => s.avatarUrl);
  const isGenerating = useGameStore((s) => s.isGeneratingAvatar);
  const avatarError = useGameStore((s) => s.avatarError);
  const hasFace = useGameStore((s) => !!s.playerFaceImageUrl);
  const generateAvatar = useGameStore((s) => s.generateAvatar);
  const enterWorld = useGameStore((s) => s.enterWorld);

  const world = selectedCityId ? worlds[selectedCityId] : null;
  const era = world?.era ?? 'greece';
  const cityName = world?.name ?? 'the ancient world';
  const skins = skinsForEra(era);
  const chosen = selectedSkinId ? getSkin(selectedSkinId) : null;
  const done = !isGenerating && (avatarUrl || avatarError) && !!selectedSkinId;

  return (
    <div style={{
      position: 'fixed', inset: 0, overflowY: 'auto',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(ellipse at center, #2a1a08 0%, #000 100%)',
      color: '#f5e9c8', fontFamily: 'Georgia, serif', padding: 24,
    }}>
      <h1 style={{ fontSize: 32, margin: '0 0 4px', letterSpacing: 2 }}>Choose your guise</h1>
      <p style={{ opacity: 0.7, marginTop: 0, marginBottom: 24 }}>
        How will you appear in {cityName}?
        {!hasFace && ' (no photo captured — outfits will use a default likeness)'}
      </p>

      {/* Generating / result panel */}
      {selectedSkinId && (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          marginBottom: 24, minHeight: 60,
        }}>
          {isGenerating && (
            <div style={{ textAlign: 'center' }}>
              <div className="cod-spin" style={{
                width: 36, height: 36, margin: '0 auto 12px',
                border: '3px solid rgba(245,233,200,0.25)', borderTopColor: '#f5cf7d', borderRadius: '50%',
                animation: 'cod-spin 0.9s linear infinite',
              }} />
              <div style={{ opacity: 0.85 }}>The tailors of antiquity are dressing you as a {chosen?.name}…</div>
              <div style={{ opacity: 0.5, fontSize: 12, marginTop: 4 }}>(fal.ai · ~15–30s)</div>
              <style>{`@keyframes cod-spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          )}
          {done && avatarUrl && (
            <img
              src={avatarUrl}
              alt="Your avatar"
              style={{ width: 220, borderRadius: 10, border: '1px solid #8a6f3f', boxShadow: '0 8px 24px rgba(0,0,0,0.6)' }}
            />
          )}
          {done && !avatarUrl && (
            <div style={{ color: '#ffb38c', maxWidth: 460, textAlign: 'center', fontSize: 14 }}>
              Couldn't forge your likeness ({avatarError}). You can still enter with a default avatar
              or try another guise.
            </div>
          )}
        </div>
      )}

      {/* Skin cards */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 820 }}>
        {skins.map((s) => {
          const active = s.id === selectedSkinId;
          return (
            <button
              key={s.id}
              disabled={isGenerating}
              onClick={() => generateAvatar(s.id)}
              style={{
                width: 240, textAlign: 'left', cursor: isGenerating ? 'wait' : 'pointer',
                background: active ? 'rgba(138,111,63,0.25)' : 'rgba(20,14,8,0.85)',
                color: '#f5e9c8', border: `1px solid ${active ? '#f5cf7d' : '#8a6f3f'}`,
                borderRadius: 10, padding: 16, fontFamily: 'Georgia, serif',
                opacity: isGenerating && !active ? 0.5 : 1,
              }}
            >
              <div style={{ fontSize: 19, marginBottom: 6 }}>{s.name}</div>
              <div style={{ fontSize: 13, opacity: 0.8, lineHeight: 1.5 }}>{s.description}</div>
            </button>
          );
        })}
      </div>

      {/* Enter */}
      <button
        onClick={enterWorld}
        disabled={!selectedSkinId || isGenerating}
        style={{
          marginTop: 28, padding: '12px 28px',
          background: !selectedSkinId || isGenerating ? 'rgba(138,111,63,0.4)' : '#8a6f3f',
          border: 'none', borderRadius: 6, color: '#1a1208',
          cursor: !selectedSkinId || isGenerating ? 'not-allowed' : 'pointer',
          fontFamily: 'Georgia, serif', fontSize: 16, fontWeight: 600,
        }}
      >
        {isGenerating ? 'Forging your likeness…' : `Enter ${cityName} →`}
      </button>
    </div>
  );
}
