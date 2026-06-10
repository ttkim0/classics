/**
 * Offline character baker — the NPC equivalent of prebake.ts.
 *
 *   npm run prebake:chars             # bake every character in shared/characters.ts
 *   npm run prebake:chars diogenes    # only the given ids
 *
 * For each character: flux/dev makes a clean full-body reference portrait, then
 * trellis turns it into a 3D GLB mesh. Both are downloaded into
 * public/characters/<id>/ and recorded in public/characters/manifest.json, which
 * the frontend loads to place real 3D NPCs in the world. Idempotent + merges, so
 * re-baking one character keeps the others.
 */
import './env';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHARACTERS, type CharacterDef } from '../shared/characters';
import { generateImage, imageTo3D } from './falai-client';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PUBLIC_CHARS = join(__dirname, '..', 'public', 'characters');

interface CharManifestEntry extends CharacterDef {
  image: string; // public path to reference portrait
  model: string; // public path to GLB
}

async function download(url: string, dest: string): Promise<void> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download failed (${res.status}) for ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(dest, buf);
  console.log(`    ↓ ${dest.replace(PUBLIC_CHARS, 'public/characters')} (${(buf.length / 1e6).toFixed(1)} MB)`);
}

async function bake(c: CharacterDef): Promise<CharManifestEntry> {
  console.log(`\n=== ${c.name} (${c.id}) ===`);
  const started = Date.now();

  console.log('  flux/dev: generating reference portrait…');
  const imageUrl = await generateImage({ prompt: c.appearance, imageSize: 'portrait_4_3' });

  console.log('  trellis: converting image → 3D mesh (~1–2 min)…');
  const glbUrl = await imageTo3D(imageUrl);

  const dir = join(PUBLIC_CHARS, c.id);
  await mkdir(dir, { recursive: true });
  await download(imageUrl, join(dir, 'ref.png'));
  await download(glbUrl, join(dir, 'model.glb'));

  console.log(`  ✓ ${c.name} baked in ${((Date.now() - started) / 60000).toFixed(1)} min`);
  return {
    ...c,
    image: `/characters/${c.id}/ref.png`,
    model: `/characters/${c.id}/model.glb`,
  };
}

async function main() {
  const ids = process.argv.slice(2).filter((a) => !a.startsWith('-'));
  const targets = ids.length ? CHARACTERS.filter((c) => ids.includes(c.id)) : CHARACTERS;
  if (!targets.length) {
    console.error(`No matching characters. Known: ${CHARACTERS.map((c) => c.id).join(', ')}`);
    process.exit(1);
  }
  if (!process.env.FAL_API_KEY && !process.env.FAL_KEY) {
    console.error('FAL_API_KEY not set (put it in .env).');
    process.exit(1);
  }

  await mkdir(PUBLIC_CHARS, { recursive: true });
  const manifestPath = join(PUBLIC_CHARS, 'manifest.json');
  const manifest: Record<string, CharManifestEntry> = existsSync(manifestPath)
    ? JSON.parse(await readFile(manifestPath, 'utf8'))
    : {};

  console.log(`Baking ${targets.length} character(s): ${targets.map((c) => c.id).join(', ')}`);
  for (const c of targets) {
    try {
      manifest[c.id] = await bake(c);
      await writeFile(manifestPath, JSON.stringify(manifest, null, 2));
    } catch (err) {
      console.error(`  ✗ ${c.id} failed:`, err instanceof Error ? err.message : err);
    }
  }
  console.log(`\nManifest written: ${manifestPath}`);
  console.log(`Characters ready: ${Object.keys(manifest).join(', ') || '(none)'}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
