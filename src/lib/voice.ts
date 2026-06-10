/**
 * Free text-to-speech via the browser's built-in Web Speech API (no ElevenLabs,
 * no API key, no cost). Used to voice NPC dialogue and the arrival guide.
 * Per-character pitch/rate give each figure a distinct sound.
 */

let cachedVoices: SpeechSynthesisVoice[] = [];
function loadVoices() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  cachedVoices = window.speechSynthesis.getVoices();
}
if (typeof window !== 'undefined' && window.speechSynthesis) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;

  // Browsers gate speech behind a user gesture. Prime the engine on the first
  // click/keypress so later auto-narration (the guide, NPC replies) actually
  // plays — otherwise it's silently dropped on many browsers when deployed.
  const unlock = () => {
    try {
      window.speechSynthesis.resume();
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      window.speechSynthesis.speak(u);
    } catch { /* ignore */ }
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
  };
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);
}

// Known natural-sounding, deeper voices by platform (best first).
const MALE_NAMES = [
  'Daniel (Enhanced)', 'Daniel', 'Arthur', 'Oliver', 'Tom', 'Lee', 'Aaron',
  'Google UK English Male', 'Microsoft Guy Online (Natural)', 'Microsoft Davis Online (Natural)',
  'Rocko', 'Reed', 'Eddy', 'Alex', 'Rishi',
];
const FEMALE_NAMES = [
  'Serena (Enhanced)', 'Serena', 'Kate', 'Stephanie', 'Samantha', 'Karen', 'Moira',
  'Google UK English Female', 'Microsoft Aria Online (Natural)', 'Victoria',
];

/** Score voices to prefer rich/natural ones over robotic 'compact' defaults. */
function pickVoice(prefer: 'male' | 'female'): SpeechSynthesisVoice | undefined {
  if (!cachedVoices.length) loadVoices();
  const en = cachedVoices.filter((v) => /^en[-_]/i.test(v.lang) || /english/i.test(v.name));
  const pool = en.length ? en : cachedVoices;
  const names = prefer === 'female' ? FEMALE_NAMES : MALE_NAMES;

  const score = (v: SpeechSynthesisVoice): number => {
    let s = 0;
    const n = v.name;
    const idx = names.findIndex((x) => x.toLowerCase() === n.toLowerCase());
    if (idx >= 0) s += 1000 - idx * 10;
    if (/enhanced|premium|natural|neural/i.test(n)) s += 400; // high-quality variants
    if (/google/i.test(n)) s += 200; // Chrome's cloud voices are smooth
    if (/compact|eloquence/i.test(n)) s -= 300; // the robotic ones
    if (/en-GB|en_GB/i.test(v.lang)) s += 40; // British reads well for antiquity
    return s;
  };

  return [...pool].sort((a, b) => score(b) - score(a))[0];
}

export interface VoiceProfile {
  gender: 'male' | 'female';
  pitch: number; // 0–2 (1 default)
  rate: number; // 0.1–10 (1 default)
}

/** Per-character voice flavor. Falls back to a default deep male voice. */
// Deeper, slower = more gravitas. Pitch <1 lowers the voice; rate <1 slows it.
export const VOICE_PROFILES: Record<string, VoiceProfile> = {
  diogenes: { gender: 'male', pitch: 0.65, rate: 0.9 },
  socrates: { gender: 'male', pitch: 0.78, rate: 0.92 },
  plato: { gender: 'male', pitch: 0.72, rate: 0.92 },
  aristotle: { gender: 'male', pitch: 0.82, rate: 0.95 },
  alexander: { gender: 'male', pitch: 0.85, rate: 1.0 },
  leonidas: { gender: 'male', pitch: 0.58, rate: 0.88 },
  archimedes: { gender: 'male', pitch: 0.9, rate: 1.0 },
  pericles: { gender: 'male', pitch: 0.74, rate: 0.92 },
  pythia: { gender: 'female', pitch: 0.95, rate: 0.82 },
  pythagoras: { gender: 'male', pitch: 0.7, rate: 0.9 },
  thales: { gender: 'male', pitch: 0.68, rate: 0.9 },
  herodotus: { gender: 'male', pitch: 0.85, rate: 0.98 },
  hippocrates: { gender: 'male', pitch: 0.8, rate: 0.93 },
  homer: { gender: 'male', pitch: 0.62, rate: 0.86 },
  pindar: { gender: 'male', pitch: 0.82, rate: 0.95 },
  // The narrator/guide voice (the player's own guide) — warm, measured.
  guide: { gender: 'male', pitch: 0.8, rate: 0.94 },
};

/** Remove *stage directions* and markdown so they aren't read aloud. */
function clean(text: string): string {
  return text
    .replace(/\*[^*]*\*/g, ' ')
    .replace(/[#_`>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function emit(spoken: string, profile: VoiceProfile): void {
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(spoken);
  const v = pickVoice(profile.gender);
  if (v) u.voice = v;
  u.pitch = profile.pitch;
  u.rate = profile.rate;
  try { window.speechSynthesis.resume(); } catch { /* Chrome sometimes pauses */ }
  window.speechSynthesis.speak(u);
}

export function speak(text: string, profileKey?: string): void {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  const spoken = clean(text);
  if (!spoken) return;
  const profile = (profileKey && VOICE_PROFILES[profileKey]) || { gender: 'male', pitch: 0.78, rate: 0.92 };

  if (!cachedVoices.length) loadVoices();
  if (cachedVoices.length) { emit(spoken, profile); return; }

  // First call right after page load: the voice list often isn't ready yet, and
  // a speak() with no voices is silently dropped (why the FIRST zone was mute
  // but later ones spoke). Wait for voices to arrive, then speak.
  let tries = 0;
  const iv = window.setInterval(() => {
    loadVoices();
    if (cachedVoices.length || ++tries >= 16) {
      window.clearInterval(iv);
      emit(spoken, profile);
    }
  }, 150);
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
}
