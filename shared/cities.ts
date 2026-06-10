/**
 * Travelable zones — each one World Labs Marble world (a photoreal "bubble").
 * Grouped by `era`; the `start:true` zone is the spawn point. The in-game Map &
 * "Where to?" menu use `coords` ([lat, lng], real geography) and `region`.
 * All locations, names, and coordinates are historically/geographically accurate.
 * Add a zone here, then `npm run prebake <id>`.
 */
export interface CityDef {
  id: string;
  name: string;
  era: 'greece' | 'rome';
  region: string;
  /** Real-world [latitude, longitude] — used to place the map portal. */
  coords: [number, number];
  start?: boolean;
  blurb: string;
  prompt: string;
  model?: 'marble-1.1' | 'marble-1.1-plus';
}

const PLUS = 'marble-1.1-plus' as const;
const TAIL = 'Warm Mediterranean light, photorealistic, historically accurate, no people, no text.';

export const CITIES: CityDef[] = [
  // ───────────────────────── ATTICA (Athens & around) ─────────────────────────
  {
    id: 'athens', name: 'The Agora', era: 'greece', region: 'Attica', coords: [37.975, 23.723],
    start: true, model: PLUS,
    blurb: 'The Agora at the height of the Classical age — marble stoas, olive trees, and philosophers arguing in the shade.',
    prompt:
      'Ancient Athens, the Agora, 4th century BCE, golden hour. A sunlit open-air marketplace surrounded by ' +
      'white marble Doric and Ionic columns, a long colonnaded stoa, terracotta-roofed temples, the Acropolis ' +
      'on a distant hill, olive trees, stone-paved plaza, market stalls with amphorae and woven cloth. ' + TAIL,
  },
  {
    id: 'acropolis', name: 'The Acropolis', era: 'greece', region: 'Attica', coords: [37.971, 23.726], model: PLUS,
    blurb: 'Atop the sacred rock before the Parthenon, marble gleaming over all of Athens.',
    prompt:
      'Atop the Acropolis of ancient Athens, 5th century BCE, golden hour. Standing on the marble summit before ' +
      'the Parthenon with its towering white Doric columns and painted pediment sculptures, the Erechtheion with ' +
      'its Caryatid maiden columns nearby, the colossal bronze Athena Promachos statue, marble paving, the city ' +
      'and sea far below. ' + TAIL,
  },
  {
    id: 'parthenon', name: 'Inside the Parthenon', era: 'greece', region: 'Attica', coords: [37.9716, 23.7266], model: PLUS,
    blurb: 'The dim cella of the great temple, before the gold-and-ivory statue of Athena.',
    prompt:
      'Interior cella of the Parthenon temple in ancient Athens, 5th century BCE. The towering chryselephantine ' +
      'statue of Athena Parthenos by Phidias — gold robes and ivory skin, helmet, holding a winged Nike and a ' +
      'shield — rising between two tiers of Doric columns, dim sacred light from the doorway, marble floor, ' +
      'painted ceiling beams. ' + TAIL,
  },
  {
    id: 'dionysus', name: 'Theatre of Dionysus', era: 'greece', region: 'Attica', coords: [37.9706, 23.7278], model: PLUS,
    blurb: 'The birthplace of drama on the south slope of the Acropolis.',
    prompt:
      'The Theatre of Dionysus on the south slope of the Athenian Acropolis, 4th century BCE. A great semicircular ' +
      'theatre of curved stone seating tiers carved into the hillside, a circular orchestra with a stone altar, ' +
      'a marble skene stage building behind, the Acropolis rock rising above, the city beyond. ' + TAIL,
  },
  {
    id: 'academy', name: "Plato's Academy", era: 'greece', region: 'Attica', coords: [37.992, 23.708], model: PLUS,
    blurb: 'The olive grove school where Plato taught — geometry and philosophy among the trees.',
    prompt:
      "Plato's Academy outside ancient Athens, 4th century BCE, soft morning light. A shaded sacred grove of " +
      "olive and plane trees with marble walkways, a colonnaded gymnasium and exedra benches, low altars to the " +
      "Muses, a garden enclosure, the city walls in the distance. " + TAIL,
  },
  {
    id: 'lyceum', name: "Aristotle's Lyceum", era: 'greece', region: 'Attica', coords: [37.975, 23.745], model: PLUS,
    blurb: 'The peripatetic school where Aristotle walked and lectured.',
    prompt:
      "Aristotle's Lyceum in ancient Athens, 4th century BCE. A colonnaded peripatos walkway and palaestra " +
      "courtyard among plane trees, marble columns, a fountain, scattered scrolls and benches, a sanctuary of " +
      "Apollo Lykeios nearby. " + TAIL,
  },
  {
    id: 'piraeus', name: 'Piraeus Harbor', era: 'greece', region: 'Attica', coords: [37.942, 23.646], model: PLUS,
    blurb: 'The bustling port of Athens — triremes, ship-sheds, and merchants from across the sea.',
    prompt:
      'The harbor of Piraeus, port of ancient Athens, 5th century BCE morning. Wooden triremes and merchant ships ' +
      'moored at stone quays, ship-sheds, wooden docks, coiled ropes and stacked amphorae, terracotta-roofed ' +
      'warehouses, the calm blue bay. ' + TAIL,
  },
  {
    id: 'sounion', name: 'Cape Sounion', era: 'greece', region: 'Attica', coords: [37.650, 24.025], model: PLUS,
    blurb: 'The Temple of Poseidon on a cliff above the wine-dark Aegean.',
    prompt:
      'The Temple of Poseidon at Cape Sounion, 440 BCE, late afternoon. A gleaming white marble Doric temple of ' +
      'tall columns on a rugged cliff promontory high above the deep blue Aegean Sea, dramatic coastline, ' +
      'scrubby vegetation, marble steps, distant islands on the horizon. ' + TAIL,
  },
  {
    id: 'marathon', name: 'Plain of Marathon', era: 'greece', region: 'Attica', coords: [38.150, 23.963], model: PLUS,
    blurb: 'The plain where Athens turned back the Persians in 490 BCE.',
    prompt:
      'The plain of Marathon, Attica, 490 BCE. A broad coastal plain of dry grass and marsh between mountains and ' +
      'the sea, the great earthen burial mound (the Soros) of the Athenian dead, scattered bronze shields and ' +
      'spears, the bay beyond. ' + TAIL,
  },

  // ───────────────────────── CENTRAL GREECE ─────────────────────────
  {
    id: 'delphi', name: 'Delphi', era: 'greece', region: 'Central Greece', coords: [38.482, 22.501], model: PLUS,
    blurb: 'The navel of the world — the Oracle of Apollo on the slopes of Parnassus.',
    prompt:
      'The Sanctuary of Apollo at Delphi, slopes of Mount Parnassus, 4th century BCE. The Sacred Way winding ' +
      'uphill past small marble treasuries and bronze votive statues to the great Doric Temple of Apollo on its ' +
      'terrace, the theatre above on the mountainside, dramatic cliffs (the Phaedriades), pine trees, the valley ' +
      'far below. ' + TAIL,
  },
  {
    id: 'thebes', name: 'Thebes', era: 'greece', region: 'Central Greece', coords: [38.320, 23.319], model: PLUS,
    blurb: 'The seven-gated city of Oedipus and the Sacred Band.',
    prompt:
      'Ancient Thebes in Boeotia, 4th century BCE. A fortified Greek city with the Cadmea citadel on a low hill, ' +
      'massive stone walls with seven gates, terracotta-roofed houses, a temple, agora, and the Boeotian plain ' +
      'with grazing land beyond. ' + TAIL,
  },
  {
    id: 'thermopylae', name: 'Thermopylae', era: 'greece', region: 'Central Greece', coords: [38.796, 22.536], model: PLUS,
    blurb: 'The narrow pass where Leonidas and the 300 made their stand.',
    prompt:
      'The pass of Thermopylae, 480 BCE. A narrow coastal mountain pass between steep cliffs and the sea, hot ' +
      'sulphur springs steaming, a low stone defensive wall, scrub and rock, the Malian Gulf on one side and ' +
      'sheer mountains on the other. ' + TAIL,
  },

  // ───────────────────────── PELOPONNESE ─────────────────────────
  {
    id: 'olympia', name: 'Olympia', era: 'greece', region: 'Peloponnese', coords: [37.638, 21.630], model: PLUS,
    blurb: 'The sacred Altis and the stadium where the Olympic Games were born.',
    prompt:
      'The sanctuary of Olympia, 4th century BCE. The sacred Altis grove enclosing the great Doric Temple of Zeus ' +
      'and the older Temple of Hera, rows of treasuries at the foot of the Kronion hill, open-air altars, bronze ' +
      'votive statues, and the running track of the stadium with its earthen embankments nearby. ' + TAIL,
  },
  {
    id: 'olympia_zeus', name: 'Statue of Zeus', era: 'greece', region: 'Peloponnese', coords: [37.6385, 21.6312], model: PLUS,
    blurb: 'Inside the temple, before Phidias’ gold-and-ivory Zeus — a wonder of the world.',
    prompt:
      'Interior of the Temple of Zeus at Olympia, 430 BCE. The colossal chryselephantine statue of Zeus by ' +
      'Phidias, 12 metres tall, seated on an ornate cedar throne inlaid with ebony, ivory, gold and gems, holding ' +
      'a winged Nike and a sceptre with an eagle, between two tiers of Doric columns, dim sacred light. ' + TAIL,
  },
  {
    id: 'sparta', name: 'Sparta', era: 'greece', region: 'Peloponnese', coords: [37.074, 22.430], model: PLUS,
    blurb: 'The austere warrior city in the Eurotas valley, unwalled and proud.',
    prompt:
      'First-person eye-level ground view, standing in the agora of ancient Sparta in Laconia, Greece, 5th ' +
      'century BCE. A plain dusty packed-earth square at street level, ringed by simple austere low buildings ' +
      'and modest unpainted Doric stone porticoes, a plain stone altar, a training ground (dromos) with wooden ' +
      'racks of spears and round bronze hoplon shields, the reedy Eurotas river just beyond, and the long ridge ' +
      'of Mount Taygetus low on the far horizon. Photographed from a person standing on the ground at eye height. ' + TAIL,
  },
  {
    id: 'corinth', name: 'Corinth', era: 'greece', region: 'Peloponnese', coords: [37.906, 22.879], model: PLUS,
    blurb: 'The wealthy crossroads city beneath the towering Acrocorinth.',
    prompt:
      'Ancient Corinth, 5th century BCE. A prosperous Greek city with the archaic Doric Temple of Apollo on a ' +
      'rise, a busy agora and colonnades, the Peirene fountain, and the massive rock of the Acrocorinth citadel ' +
      'towering above, the Gulf of Corinth in the distance. ' + TAIL,
  },
  {
    id: 'mycenae', name: 'Mycenae', era: 'greece', region: 'Peloponnese', coords: [37.731, 22.756], model: PLUS,
    blurb: 'The citadel of Agamemnon and the Lion Gate.',
    prompt:
      'The citadel of Mycenae, Bronze Age Greece. Massive Cyclopean stone walls of huge boulders, the famous Lion ' +
      'Gate with its relief of two lionesses over the lintel, the royal palace (megaron) on the hilltop, grave ' +
      'circles, the rugged Argolid hills around. ' + TAIL,
  },
  {
    id: 'epidaurus', name: 'Epidaurus', era: 'greece', region: 'Peloponnese', coords: [37.596, 23.079], model: PLUS,
    blurb: 'The great theatre and the healing sanctuary of Asclepius.',
    prompt:
      'The Theatre of Epidaurus and Sanctuary of Asclepius, 4th century BCE. A vast, perfectly proportioned Greek ' +
      'theatre of pale stone seating tiers set into a green hillside, a circular orchestra, and below it the ' +
      'healing sanctuary with the round tholos, the temple of Asclepius, and pine forest around. ' + TAIL,
  },

  // ───────────────────────── MACEDON & THE NORTH ─────────────────────────
  {
    id: 'pella', name: 'Pella', era: 'greece', region: 'Macedon', coords: [40.762, 22.524], model: PLUS,
    blurb: 'The Macedonian royal capital — birthplace of Alexander the Great.',
    prompt:
      'Pella, capital of ancient Macedon, 4th century BCE. A grand Greek royal city with a colonnaded palace, ' +
      'wide paved avenues, courtyard houses with elaborate pebble-mosaic floors, an agora, and the Macedonian ' +
      'plain stretching to distant mountains. ' + TAIL,
  },
  {
    id: 'olympus', name: 'Mount Olympus', era: 'greece', region: 'Macedon', coords: [40.085, 22.358], model: PLUS,
    blurb: 'The marble palace of the gods atop the highest peak in Greece.',
    prompt:
      'The marble palace of the gods on the summit of Mount Olympus, Greek mythology. A grand open-air courtyard ' +
      'of gleaming white marble with tall Doric and Ionic columns, golden thrones of the twelve gods arranged in ' +
      'a circle, polished marble floor, statues and golden braziers, a clear bright blue sky, distant mountain ' +
      'peaks on the horizon below. Solid detailed architecture, ' + TAIL,
  },

  // ───────────────────────── ISLANDS & CRETE ─────────────────────────
  {
    id: 'delos', name: 'Delos', era: 'greece', region: 'Cyclades', coords: [37.393, 25.268], model: PLUS,
    blurb: 'The sacred island birthplace of Apollo and Artemis.',
    prompt:
      'The sacred island of Delos, 5th century BCE. The Terrace of the Lions — a row of archaic white marble lion ' +
      'statues facing the sacred lake, temples of Apollo, marble avenues, palm trees, and the blue Aegean ' +
      'surrounding the low sun-bleached island. ' + TAIL,
  },
  {
    id: 'knossos', name: 'Palace of Knossos', era: 'greece', region: 'Crete', coords: [35.298, 25.163], model: PLUS,
    blurb: 'The labyrinthine Minoan palace of King Minos, with its red columns and frescoes.',
    prompt:
      'The Palace of Knossos on Crete, Minoan Bronze Age. A grand multi-storey palace with distinctive downward-' +
      'tapering red and black columns, bright frescoes of bulls and dolphins and processions on the walls, the ' +
      'throne room with its alabaster gypsum throne flanked by painted griffins, a central courtyard, light ' +
      'wells, olive trees beyond. ' + TAIL,
  },
  {
    id: 'rhodes', name: 'Colossus of Rhodes', era: 'greece', region: 'Dodecanese', coords: [36.451, 28.227], model: PLUS,
    blurb: 'The towering bronze sun-god guarding the harbor — a wonder of the world.',
    prompt:
      'The harbor of Rhodes with the Colossus, 280 BCE. An enormous bronze statue of the sun-god Helios, nude in ' +
      'the heroic Greek style with a spiked sun-ray crown, one hand shading his eyes, standing on a marble plinth ' +
      'beside the entrance of Mandraki harbor, Greek ships below, the city and sea around. ' + TAIL,
  },

  // ───────────────────────── IONIA (Asia Minor coast) ─────────────────────────
  {
    id: 'samos', name: 'Samos', era: 'greece', region: 'Ionia', coords: [37.755, 26.977], model: PLUS,
    blurb: 'Island of Pythagoras and the colossal Temple of Hera.',
    prompt:
      'The island of Samos, 6th century BCE. The vast Heraion sanctuary with the enormous Ionic Temple of Hera ' +
      'and its forest of tall columns, a sacred way lined with statues, the green island hills, and the harbor ' +
      'with Greek ships and the Aegean beyond. ' + TAIL,
  },
  {
    id: 'miletus', name: 'Miletus', era: 'greece', region: 'Ionia', coords: [37.530, 27.277], model: PLUS,
    blurb: 'The birthplace of philosophy and the first natural scientists.',
    prompt:
      'Ancient Miletus, Ionia, 6th century BCE. A prosperous Ionian Greek port city laid out on a grid, marble ' +
      'colonnades and an agora, a harbor with merchant ships, fine Ionic temples, the Aegean coast and gentle ' +
      'hills. ' + TAIL,
  },
  {
    id: 'ephesus', name: 'Temple of Artemis', era: 'greece', region: 'Ionia', coords: [37.949, 27.364], model: PLUS,
    blurb: 'The colossal Temple of Artemis at Ephesus — a wonder of the world.',
    prompt:
      'The Temple of Artemis at Ephesus, 4th century BCE. An immense Ionic marble temple with a forest of 127 ' +
      'towering sculpted columns, a grand stepped platform, richly painted pediment and friezes, a great altar ' +
      'before it, the Ionian city and hills beyond. ' + TAIL,
  },
  {
    id: 'halicarnassus', name: 'Mausoleum', era: 'greece', region: 'Ionia', coords: [37.038, 27.424], model: PLUS,
    blurb: 'The towering tomb of Mausolus at Halicarnassus — a wonder of the world.',
    prompt:
      'The Mausoleum at Halicarnassus, 350 BCE. A towering white marble tomb monument: a tall podium, a colonnade ' +
      'of Ionic columns, a stepped pyramid roof crowned by a colossal marble four-horse chariot (quadriga), ' +
      'ringed with sculpted friezes and statues, the harbor city of Halicarnassus and the sea beyond. ' + TAIL,
  },

  // ───────────────────────── MAGNA GRAECIA (Sicily) ─────────────────────────
  {
    id: 'syracuse', name: 'Syracuse', era: 'greece', region: 'Sicily', coords: [37.063, 15.288], model: PLUS,
    blurb: 'The mighty Greek city of Sicily — home of Archimedes.',
    prompt:
      'Ancient Syracuse on Sicily, 3rd century BCE. A great Greek colonial city with a large stone theatre cut ' +
      'into the hillside, a Doric temple of Apollo, the island of Ortygia with the temple of Athena and the ' +
      'Arethusa spring, a busy harbor with triremes, and the blue Ionian Sea. ' + TAIL,
  },

  // ───────────────────────── ROME (separate era) ─────────────────────────
  {
    id: 'rome', name: 'Rome', era: 'rome', region: 'Latium', coords: [41.893, 12.485],
    start: true, model: PLUS,
    blurb: 'The Forum Romanum at its imperial peak — triumphal arches, the Senate house, and travertine everywhere.',
    prompt:
      'Ancient Rome, the Roman Forum, 1st century CE at the height of the Empire, midday. Grand travertine and ' +
      'marble basilicas, a triumphal arch, the columned Temple of Saturn, the Curia (Senate house), red-tiled ' +
      'rooftops, statues on pedestals, a broad stone-paved via, cypress trees. Sunlit, dramatic, photorealistic, ' +
      'historically accurate, no people, no text.',
  },
];

export function getCity(id: string): CityDef | undefined {
  return CITIES.find((c) => c.id === id);
}
