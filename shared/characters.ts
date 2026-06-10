/**
 * Historical NPCs. Each has:
 *  - an `appearance` prompt → flux/dev makes a clean full-body portrait, which
 *    trellis turns into a 3D GLB mesh (baked by server/character-prebake.ts).
 *  - placement (`home` city + ground x/z) and tuning (`scale`, `yOffset`,
 *    `faceOffset`) the in-world loader uses.
 * Appearance prompts follow Terry's character bible — each figure must be
 * recognizable at a glance (silhouette, signature props, distinctive features).
 */
export interface CharacterDef {
  id: string;
  name: string;
  era: 'greece' | 'rome';
  /** Which baked world they stand in. */
  home: string;
  blurb: string;
  /** Ground position [x, z] in the world; y comes from the world floor. */
  ground: [number, number];
  /** flux/dev prompt for the full-body reference image. */
  appearance: string;
  /** Default in-world tuning (overridable in the baked manifest). */
  scale: number;
  yOffset: number;
  faceOffset: number;
}

const STUDIO =
  'standing upright facing forward, full body visible head to toe, neutral A-pose, ' +
  'centered in frame, photorealistic, historically accurate, plain solid white background, ' +
  'soft even studio lighting, sharp focus, ultra detailed';

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'diogenes',
    name: 'Diogenes',
    era: 'greece',
    home: 'athens',
    blurb: 'The Cynic who lives in a jar and carries a lamp by daylight, seeking an honest man.',
    ground: [2.5, -6],
    scale: 2.0,
    yOffset: 0,
    faceOffset: 0,
    appearance:
      'Diogenes the Cynic, a gaunt lean elderly ancient Greek philosopher in his 70s, ' +
      'sun-weathered leathery tan skin, visible ribs, wiry weathered muscles, ' +
      'long tangled unkempt gray beard reaching his chest, long messy gray hair, deep wrinkles, ' +
      'sharp piercing eyes, wearing a single dirty ragged brown wool cloak with torn frayed edges ' +
      'draped over one shoulder leaving the chest bare, barefoot, holding a gnarled wooden walking ' +
      'staff in one hand and a small old bronze oil lantern in the other, ' + STUDIO,
  },
  {
    id: 'socrates',
    name: 'Socrates',
    era: 'greece',
    home: 'athens',
    blurb: 'The questioner of Athens — snub-nosed, barefoot, and relentless about virtue.',
    ground: [-3, -7.5],
    scale: 2.0,
    yOffset: 0,
    faceOffset: 0,
    appearance:
      'Socrates, a 65 year old ancient Greek philosopher, stout slightly overweight stocky build, ' +
      'average height, completely bald shiny head, broad flat wide snub nose, thick curly gray beard, ' +
      'kind but intense eyes, satyr-like homely face, wearing a clean draped white woolen himation robe ' +
      'over one shoulder, simple leather sandals, calm thoughtful posture with one hand slightly raised, ' +
      STUDIO,
  },
  {
    id: 'plato',
    name: 'Plato',
    era: 'greece',
    home: 'academy',
    blurb: 'Student of Socrates, founder of the Academy — noble, broad-shouldered, ever lecturing.',
    ground: [5, -10],
    scale: 2.0,
    yOffset: 0,
    faceOffset: 0,
    appearance:
      'Plato, a noble dignified 50 year old ancient Greek philosopher, athletic broad-shouldered ' +
      'powerful build, well-groomed full brown and gray beard, noble handsome facial structure, ' +
      'intelligent calm eyes, wearing a flowing pristine white robe himation with a deep blue woven ' +
      'trim and border, fine leather sandals, holding a rolled papyrus scroll, authoritative upright ' +
      'posture, ' + STUDIO,
  },
  {
    id: 'aristotle',
    name: 'Aristotle',
    era: 'greece',
    home: 'lyceum',
    blurb: 'Plato’s student, tutor to Alexander — the first scientist, cataloguing all of nature.',
    ground: [-6.5, -11],
    scale: 2.0,
    yOffset: 0,
    faceOffset: 0,
    appearance:
      'Aristotle, a slim scholarly 55 year old ancient Greek philosopher and scientist, perceptive ' +
      'intelligent eyes, neatly trimmed short brown and gray beard, refined thoughtful face, ' +
      'wearing elegant cream-colored robes with a green woven trim and border, leather sandals, ' +
      'holding a papyrus scroll in one hand and a small bronze scientific instrument in the other, ' +
      'curious observant posture, ' + STUDIO,
  },
  {
    id: 'alexander',
    name: 'Alexander the Great',
    era: 'greece',
    home: 'pella',
    // ground/yOffset tuned for Pella's hazy aerial splat (see manifest).
    blurb: 'The young Macedonian conqueror who wept for new worlds to conquer.',
    ground: [0.8, -4],
    scale: 2.05,
    yOffset: 0,
    faceOffset: 0,
    appearance:
      'Alexander the Great, a 32 year old ancient Macedonian Greek king and warrior at peak athletic ' +
      'condition, muscular heroic warrior build, clean-shaven handsome face with a strong jawline, ' +
      'famous leonine wind-swept golden blond hair, wearing an ornate gold and bronze muscled cuirass ' +
      'breastplate, a flowing crimson red cape, decorated bronze greaves, a sheathed sword at his hip, ' +
      'holding a long spear, a plumed Greek helmet tucked under one arm, commanding heroic posture, ' +
      STUDIO,
  },
  {
    id: 'leonidas',
    name: 'Leonidas',
    era: 'greece',
    home: 'sparta',
    blurb: 'The Spartan king of the Three Hundred — “come and take them.”',
    ground: [-9.5, -15],
    scale: 2.05,
    yOffset: 0,
    faceOffset: 0,
    appearance:
      'Leonidas the Spartan king, a powerful muscular 45 year old ancient Greek warrior, long dark ' +
      'braided beard, fierce intense eyes, battle-scarred weathered skin, wearing a bronze muscled ' +
      'cuirass and a transverse-crested bronze Corinthian helmet, a deep crimson red Spartan cloak, ' +
      'bronze greaves, holding a long dory spear and a large round bronze Spartan shield bearing the ' +
      'lambda symbol, fierce commanding battle stance, ' + STUDIO,
  },
  {
    id: 'archimedes',
    name: 'Archimedes',
    era: 'greece',
    home: 'syracuse',
    blurb: 'The inventor of Syracuse — give him a lever and a place to stand, and he’ll move the world.',
    ground: [0.5, -16],
    scale: 1.95,
    yOffset: 0,
    faceOffset: 0,
    appearance:
      'Archimedes of Syracuse, an ancient Greek mathematician and inventor in his 60s, wiry energetic ' +
      'build, wild unkempt gray hair and gray beard, brilliant intense excited eyes, wearing a simple ' +
      'practical off-white chiton tunic lightly stained from workshop work, leather sandals, holding a ' +
      'bronze drawing compass and a small mechanical bronze gear device, an inventor’s curious ' +
      'animated posture, ' + STUDIO,
  },
  {
    id: 'pericles', name: 'Pericles', era: 'greece', home: 'athens', ground: [6, -9],
    scale: 2.0, yOffset: 0, faceOffset: 0,
    blurb: 'The statesman of Athens’ golden age, who built the Parthenon.',
    appearance:
      'Pericles, the great Athenian statesman, a dignified noble man in his 50s, famously wearing a bronze ' +
      'Corinthian helmet pushed back on top of his head, a neatly trimmed curly beard, a fine draped white ' +
      'himation, a commanding oratorical posture with one arm slightly raised as if mid-speech, ' + STUDIO,
  },
  {
    id: 'pythia', name: 'The Pythia', era: 'greece', home: 'delphi', ground: [2, -6],
    scale: 2.0, yOffset: 0, faceOffset: 0,
    blurb: 'The oracle priestess of Apollo, who speaks the god’s riddling prophecies.',
    appearance:
      'the Pythia, the priestess oracle of Apollo at Delphi, a solemn Greek woman in flowing white and gold ' +
      'priestess robes, a laurel wreath crown, holding a laurel branch in one hand and a shallow golden phiale ' +
      'bowl in the other, a mystic faraway entranced expression, ' + STUDIO,
  },
  {
    id: 'pythagoras', name: 'Pythagoras', era: 'greece', home: 'samos', ground: [0, -3.2],
    scale: 2.0, yOffset: 0.75, faceOffset: 0,
    blurb: 'The mystic mathematician of Samos — all is number.',
    appearance:
      'Pythagoras of Samos, a Greek philosopher and mathematician in his 50s, long dark beard, a white linen ' +
      'fillet headband, flowing white robes, a serene mystical expression, holding a small tablet inscribed with ' +
      'a triangular tetractys of dots and geometric figures, ' + STUDIO,
  },
  {
    id: 'thales', name: 'Thales', era: 'greece', home: 'miletus', ground: [2, -6],
    scale: 2.0, yOffset: 0, faceOffset: 0,
    blurb: 'The first philosopher of Miletus, who said all things are water.',
    appearance:
      'Thales of Miletus, the first Greek philosopher, an elderly sage in his 60s, balding with a long white ' +
      'beard, a simple draped himation robe, a wise contemplative upward gaze, holding a wooden astronomical ' +
      'measuring staff, ' + STUDIO,
  },
  {
    id: 'herodotus', name: 'Herodotus', era: 'greece', home: 'halicarnassus', ground: [2, -6],
    scale: 2.0, yOffset: 0, faceOffset: 0,
    blurb: 'The Father of History, who wandered the known world gathering its tales.',
    appearance:
      'Herodotus of Halicarnassus, the Greek historian, a curious worldly man in his 40s, neatly curled beard, ' +
      'a traveling himation, a leather satchel of scrolls at his side, holding an unrolled papyrus scroll, an ' +
      'inquisitive storyteller’s expression, ' + STUDIO,
  },
  {
    id: 'hippocrates', name: 'Hippocrates', era: 'greece', home: 'epidaurus', ground: [2, -6],
    scale: 2.0, yOffset: 0, faceOffset: 0,
    blurb: 'The father of medicine — disease has natural causes, not divine ones.',
    appearance:
      'Hippocrates, the father of Greek medicine, a calm reassuring physician in his 50s, short gray beard, a ' +
      'plain white himation, holding a medical scroll and a sprig of healing herbs, a serpent-entwined ' +
      'Asclepian wooden staff beside him, kindly attentive expression, ' + STUDIO,
  },
  {
    id: 'homer', name: 'Homer', era: 'greece', home: 'delos', ground: [2, -6],
    scale: 2.0, yOffset: 0, faceOffset: 0,
    blurb: 'The blind bard of the Iliad and the Odyssey.',
    appearance:
      'Homer, the blind poet of ancient Greece, a weathered old man with flowing white hair and beard and pale ' +
      'blind clouded eyes, a fillet band around his brow, a worn simple himation, holding a wooden lyre in one ' +
      'arm and a walking staff, a serene faraway expression, ' + STUDIO,
  },
  {
    id: 'pindar', name: 'Pindar', era: 'greece', home: 'thebes', ground: [2, -6],
    scale: 2.0, yOffset: 0, faceOffset: 0,
    blurb: 'The greatest lyric poet of Greece, singer of victory odes.',
    appearance:
      'Pindar, the great lyric poet of Thebes, a refined Greek man in his 40s, a laurel wreath, a well-groomed ' +
      'beard, elegant draped robes, holding a wooden lyre and a scroll of victory odes, a composed dignified ' +
      'expression, ' + STUDIO,
  },
];

export function getCharacter(id: string): CharacterDef | undefined {
  return CHARACTERS.find((c) => c.id === id);
}
