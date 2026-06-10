/**
 * Player "skins" — historically-accurate outfits per era. Used by the
 * skin-select UI (name/description) and by the fal.ai backend, which folds
 * `garb` into the identity-generation prompt so the player's own face appears
 * wearing that outfit.
 */
export interface SkinDef {
  id: string;
  name: string;
  era: 'greece' | 'rome';
  description: string;
  /** Outfit clause injected into the flux-pulid prompt. */
  garb: string;
}

export const SKINS: SkinDef[] = [
  // --- Greece ---
  {
    id: 'greek-philosopher',
    name: 'Philosopher',
    era: 'greece',
    description: 'A draped himation over a simple chiton — the dress of Socrates and Diogenes.',
    garb: 'wearing a draped off-white woolen himation cloak over a plain linen chiton, as an ancient Greek philosopher, leather sandals, holding a wooden walking staff',
  },
  {
    id: 'greek-citizen',
    name: 'Citizen',
    era: 'greece',
    description: 'A belted chiton of an ordinary free Athenian going about the agora.',
    garb: 'wearing a simple belted knee-length linen chiton tunic, as an ordinary ancient Greek citizen, leather sandals',
  },
  {
    id: 'greek-hoplite',
    name: 'Hoplite',
    era: 'greece',
    description: 'Bronze cuirass and crested helmet — a citizen-soldier of the phalanx.',
    garb: 'wearing polished bronze hoplite armor with a muscled cuirass, a crested Corinthian helmet, greaves, and a round hoplon shield, as an ancient Greek hoplite warrior',
  },
  // --- Rome ---
  {
    id: 'roman-senator',
    name: 'Senator',
    era: 'rome',
    description: 'The toga praetexta with its purple stripe — authority in the Forum.',
    garb: 'wearing a flowing white woolen toga with a broad purple senatorial stripe over a tunic, as a dignified ancient Roman senator',
  },
  {
    id: 'roman-patrician',
    name: 'Patrician',
    era: 'rome',
    description: 'An elegant tunic and toga of the Roman upper class.',
    garb: 'wearing an elegant cream tunic with a draped toga and leather sandals, as a wealthy ancient Roman patrician',
  },
  {
    id: 'roman-legionary',
    name: 'Legionary',
    era: 'rome',
    description: 'Lorica segmentata and a red tunic — a soldier of the legions.',
    garb: 'wearing segmented lorica segmentata plate armor over a red tunic, a galea helmet, a rectangular scutum shield, and caligae sandals, as an ancient Roman legionary soldier',
  },
];

export function getSkin(id: string): SkinDef | undefined {
  return SKINS.find((s) => s.id === id);
}

export function skinsForEra(era: string): SkinDef[] {
  return SKINS.filter((s) => s.era === era);
}

/** Build the full flux-pulid prompt for a given skin. */
export function buildAvatarPrompt(skin: SkinDef): string {
  const eraName = skin.era === 'greece' ? 'ancient Greece' : 'ancient Rome';
  return (
    `full-body portrait of this exact person ${skin.garb}, ` +
    `standing and facing the camera, head to toe, historically accurate ${eraName}, ` +
    `photorealistic, cinematic warm lighting, plain neutral light-grey studio background, sharp focus`
  );
}

export const AVATAR_NEGATIVE_PROMPT =
  'modern clothing, jeans, t-shirt, glasses, watch, text, watermark, logo, ' +
  'deformed face, distorted, extra limbs, multiple people, cropped head';
