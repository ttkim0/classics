import { useGameStore } from '../state/gameStore';
import { getSkin } from '../../shared/skins';

/** Small character card showing the player's generated avatar + skin name. */
export function AvatarCard() {
  const avatarUrl = useGameStore((s) => s.avatarUrl);
  const selectedSkinId = useGameStore((s) => s.selectedSkinId);
  const skin = selectedSkinId ? getSkin(selectedSkinId) : null;

  if (!avatarUrl) return null;

  return (
    <div style={{
      position: 'fixed', top: 12, right: 12,
      width: 120, borderRadius: 8, overflow: 'hidden',
      border: '1px solid #8a6f3f', background: 'rgba(20,14,8,0.85)',
      fontFamily: 'Georgia, serif', color: '#f5e9c8',
      boxShadow: '0 4px 14px rgba(0,0,0,0.5)', pointerEvents: 'none',
    }}>
      <img src={avatarUrl} alt="You" style={{ width: '100%', display: 'block' }} />
      {skin && (
        <div style={{ padding: '4px 8px', fontSize: 12, textAlign: 'center' }}>{skin.name}</div>
      )}
    </div>
  );
}
