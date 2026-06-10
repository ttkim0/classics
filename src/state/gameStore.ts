import { create } from 'zustand';

export type GamePhase = 'face-capture' | 'city-select' | 'skin-select' | 'playing';
export type CameraMode = 'first' | 'third';

export interface DialogueMessage {
  role: 'player' | 'npc';
  text: string;
}

/** One pre-baked world from the backend manifest (public/worlds/manifest.json). */
export interface WorldInfo {
  id: string;
  name: string;
  era: string;
  blurb: string;
  caption?: string;
  splat: string;
  collider: string | null;
  thumbnail: string | null;
  pano: string | null;
  transform: { position: [number, number, number]; rotation: [number, number, number]; scale: number };
  spawn: [number, number, number];
  /** Ground height (world units) where the player should stand. */
  floorY?: number;
}

/** One baked 3D NPC from /api/characters/manifest. */
export interface CharInfo {
  id: string;
  name: string;
  era: string;
  home: string;
  blurb: string;
  ground: [number, number];
  scale: number;
  yOffset: number;
  faceOffset: number;
  image: string;
  model: string;
}

interface GameState {
  phase: GamePhase;
  cameraMode: CameraMode;
  playerFaceImageUrl: string | null;

  worlds: Record<string, WorldInfo>;
  worldsLoaded: boolean;
  selectedCityId: string | null;

  characters: Record<string, CharInfo>;
  charactersLoaded: boolean;

  /** True briefly while a new zone's splat loads (shows the travel overlay). */
  traveling: boolean;
  /** Ground height of the current zone, auto-measured from its collider mesh. */
  activeFloorY: number;
  /** Free text-to-speech for NPC dialogue + the arrival guide. */
  voiceEnabled: boolean;

  // Player avatar (fal.ai)
  selectedSkinId: string | null;
  avatarUrl: string | null;
  avatarCutoutUrl: string | null;
  isGeneratingAvatar: boolean;
  avatarError: string | null;

  activeNpcId: string | null;
  dialogueHistory: Record<string, DialogueMessage[]>;
  isNpcResponding: boolean;

  setPhase: (phase: GamePhase) => void;
  toggleCameraMode: () => void;
  setPlayerFace: (url: string) => void;
  loadWorlds: () => Promise<void>;
  loadCharacters: () => Promise<void>;
  selectCity: (id: string) => void;
  travelTo: (zoneId: string) => void;
  setActiveFloorY: (y: number) => void;
  toggleVoice: () => void;
  generateAvatar: (skinId: string) => Promise<void>;
  enterWorld: () => void;
  openDialogue: (npcId: string) => void;
  closeDialogue: () => void;
  appendMessage: (npcId: string, msg: DialogueMessage) => void;
  setNpcResponding: (responding: boolean) => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  phase: 'face-capture',
  cameraMode: 'first',
  playerFaceImageUrl: null,

  worlds: {},
  worldsLoaded: false,
  selectedCityId: null,

  characters: {},
  charactersLoaded: false,

  traveling: false,
  activeFloorY: -1.6,
  voiceEnabled: true,

  selectedSkinId: null,
  avatarUrl: null,
  avatarCutoutUrl: null,
  isGeneratingAvatar: false,
  avatarError: null,

  activeNpcId: null,
  dialogueHistory: {},
  isNpcResponding: false,

  setPhase: (phase) => set({ phase }),
  toggleCameraMode: () =>
    set((s) => ({ cameraMode: s.cameraMode === 'first' ? 'third' : 'first' })),
  setPlayerFace: (url) => set({ playerFaceImageUrl: url }),

  loadWorlds: async () => {
    if (get().worldsLoaded) return;
    // Prefer the static manifest (served as a plain file in dev AND on static
    // hosts like Vercel, so it works with no backend). Fall back to the API.
    const tryFetch = async (url: string) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      return (data.worlds ?? data) as Record<string, WorldInfo>;
    };
    try {
      let worlds: Record<string, WorldInfo>;
      try {
        worlds = await tryFetch('/worlds/manifest.json');
      } catch {
        worlds = await tryFetch('/api/worldlabs/manifest');
      }
      set({ worlds, worldsLoaded: true });
    } catch {
      set({ worlds: {}, worldsLoaded: true });
    }
  },

  loadCharacters: async () => {
    if (get().charactersLoaded) return;
    // Prefer the static manifest (works on static hosts like Vercel with no
    // backend); fall back to the API route used in local dev.
    const tryFetch = async (url: string) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      return (data.characters ?? data) as Record<string, CharInfo>;
    };
    try {
      let characters: Record<string, CharInfo>;
      try {
        characters = await tryFetch('/characters/manifest.json');
      } catch {
        characters = await tryFetch('/api/characters/manifest');
      }
      set({ characters, charactersLoaded: true });
    } catch {
      set({ characters: {}, charactersLoaded: true });
    }
  },

  selectCity: (id) =>
    set({ selectedCityId: id, phase: 'skin-select', selectedSkinId: null, avatarUrl: null, avatarCutoutUrl: null, avatarError: null }),

  generateAvatar: async (skinId) => {
    set({ selectedSkinId: skinId, isGeneratingAvatar: true, avatarError: null, avatarUrl: null, avatarCutoutUrl: null });
    const faceImage = get().playerFaceImageUrl;
    if (!faceImage) {
      // No captured face — keep the skin choice but skip identity generation.
      set({ isGeneratingAvatar: false, avatarError: 'No photo captured — using a default avatar.' });
      return;
    }
    try {
      const res = await fetch('/api/falai/face-identity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ faceImage, skinId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || data.error || 'generation failed');
      set({ avatarUrl: data.avatarUrl ?? null, avatarCutoutUrl: data.cutoutUrl ?? data.avatarUrl ?? null, isGeneratingAvatar: false });
    } catch (err) {
      set({ isGeneratingAvatar: false, avatarError: err instanceof Error ? err.message : 'generation failed' });
    }
  },

  enterWorld: () => set({ phase: 'playing' }),

  travelTo: (zoneId) => {
    if (zoneId === get().selectedCityId) return;
    // Change the zone (remounts the scene via React key) and show the overlay
    // until the new splat has had time to load + decode. Reset floor to a
    // neutral default; the new zone's FloorProbe re-measures it on load.
    set({ selectedCityId: zoneId, traveling: true, activeNpcId: null, activeFloorY: -1.6 });
    setTimeout(() => set({ traveling: false }), 4000);
  },

  setActiveFloorY: (y) => set({ activeFloorY: y }),
  toggleVoice: () => set((s) => ({ voiceEnabled: !s.voiceEnabled })),

  openDialogue: (npcId) => set({ activeNpcId: npcId }),
  closeDialogue: () => set({ activeNpcId: null }),
  appendMessage: (npcId, msg) =>
    set((s) => ({
      dialogueHistory: {
        ...s.dialogueHistory,
        [npcId]: [...(s.dialogueHistory[npcId] ?? []), msg],
      },
    })),
  setNpcResponding: (responding) => set({ isNpcResponding: responding }),
}));

// Debug hook for the preview harness / console tinkering.
if (typeof window !== 'undefined') (window as any).__game = useGameStore;
