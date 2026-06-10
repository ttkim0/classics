/**
 * Offline world baker.
 *
 *   npm run prebake            # generate every city in shared/cities.ts
 *   npm run prebake rome       # only the given city ids
 *   npm run prebake -- --full  # download full-res splats (bigger, slower)
 *
 * For each city this:
 *   1. asks World Labs Marble to generate the world from its text prompt,
 *   2. polls (~5 min each) until done,
 *   3. downloads the Gaussian splat + collider mesh + thumbnail into
 *      public/worlds/<id>/, and
 *   4. writes public/worlds/manifest.json which the frontend reads at runtime.
 *
 * Worlds are cached on disk, so this only needs to run once per city (or when
 * you change a prompt). Gameplay never waits on generation.
 */
import './env';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CITIES, type CityDef } from '../shared/cities';
import { generateWorld, type MarbleWorld } from './worldlabs-client';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PUBLIC_WORLDS = join(__dirname, '..', 'public', 'worlds');

interface ManifestEntry {
  id: string;
  name: string;
  era: string;
  blurb: string;
  caption?: string;
  splat: string; // public path, e.g. /worlds/rome/world.spz
  collider: string | null;
  thumbnail: string | null;
  pano: string | null;
  worldId: string;
  worldMarbleUrl?: string;
  /** Tunable transform applied to the splat in-scene (orientation/scale fix). */
  transform: { position: [number, number, number]; rotation: [number, number, number]; scale: number };
  /** Where the player spawns; sits on the safety floor by default. */
  spawn: [number, number, number];
}

async function download(url: string, dest: string): Promise<void> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download failed (${res.status}) for ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(dest, buf);
  console.log(`    ↓ ${dest.replace(PUBLIC_WORLDS, 'public/worlds')} (${(buf.length / 1e6).toFixed(1)} MB)`);
}

function extFromUrl(url: string, fallback: string): string {
  const clean = url.split('?')[0];
  const m = clean.match(/\.([a-z0-9]+)$/i);
  return m ? `.${m[1].toLowerCase()}` : fallback;
}

async function bakeCity(city: CityDef, full: boolean): Promise<ManifestEntry> {
  console.log(`\n=== ${city.name} (${city.id}) ===`);
  console.log(`  prompt: ${city.prompt.slice(0, 80)}…`);
  const startedAt = Date.now();

  const world: MarbleWorld = await generateWorld({
    prompt: city.prompt,
    displayName: `Call of Diogenes — ${city.name}`,
    model: city.model ?? 'marble-1.1',
    onTick: (op) => {
      const mins = ((Date.now() - startedAt) / 60000).toFixed(1);
      console.log(`  …${op.done ? 'done' : 'generating'} (${mins} min elapsed)`);
    },
  });

  const dir = join(PUBLIC_WORLDS, city.id);
  await mkdir(dir, { recursive: true });

  const spzUrls = world.assets.splats?.spz_urls ?? {};
  const splatUrl = full ? spzUrls.full_res : spzUrls['500k'] ?? spzUrls['100k'] ?? spzUrls.full_res;
  if (!splatUrl) throw new Error(`no splat url returned for ${city.id}`);
  await download(splatUrl, join(dir, 'world.spz'));

  let collider: string | null = null;
  const colliderUrl = world.assets.mesh?.collider_mesh_url;
  if (colliderUrl) {
    const ext = extFromUrl(colliderUrl, '.glb');
    await download(colliderUrl, join(dir, `collider${ext}`));
    collider = `/worlds/${city.id}/collider${ext}`;
  } else {
    console.log('    (no collider mesh returned — scene will use a flat safety floor)');
  }

  let thumbnail: string | null = null;
  if (world.assets.thumbnail_url) {
    const ext = extFromUrl(world.assets.thumbnail_url, '.jpg');
    await download(world.assets.thumbnail_url, join(dir, `thumb${ext}`));
    thumbnail = `/worlds/${city.id}/thumb${ext}`;
  }

  let pano: string | null = null;
  if (world.assets.imagery?.pano_url) {
    const ext = extFromUrl(world.assets.imagery.pano_url, '.jpg');
    await download(world.assets.imagery.pano_url, join(dir, `pano${ext}`));
    pano = `/worlds/${city.id}/pano${ext}`;
  }

  console.log(`  ✓ ${city.name} baked in ${((Date.now() - startedAt) / 60000).toFixed(1)} min`);

  return {
    id: city.id,
    name: city.name,
    era: city.era,
    blurb: city.blurb,
    caption: world.assets.caption,
    splat: `/worlds/${city.id}/world.spz`,
    collider,
    thumbnail,
    pano,
    worldId: world.id,
    worldMarbleUrl: world.world_marble_url,
    // World Labs splats load upside-down in Spark → 180° flip about X. floorY is
    // left undefined here and tuned per-zone after baking (it varies by world).
    transform: { position: [0, 0, 0], rotation: [Math.PI, 0, 0], scale: 1 },
    spawn: [0, 0.5, -1],
  };
}

async function main() {
  const args = process.argv.slice(2);
  const full = args.includes('--full');
  const force = args.includes('--force');
  const ids = args.filter((a) => !a.startsWith('-'));
  let targets = ids.length ? CITIES.filter((c) => ids.includes(c.id)) : CITIES;

  if (!targets.length) {
    console.error(`No matching cities. Known: ${CITIES.map((c) => c.id).join(', ')}`);
    process.exit(1);
  }
  if (!process.env.WORLD_LABS_API_KEY) {
    console.error('WORLD_LABS_API_KEY not set (put it in .env).');
    process.exit(1);
  }

  await mkdir(PUBLIC_WORLDS, { recursive: true });

  // Merge into any existing manifest so re-baking one city keeps the others.
  const manifestPath = join(PUBLIC_WORLDS, 'manifest.json');
  const manifest: Record<string, ManifestEntry> = existsSync(manifestPath)
    ? JSON.parse(await readFile(manifestPath, 'utf8'))
    : {};

  // Resume-friendly: skip zones already baked (manifest entry + splat on disk)
  // unless --force. So you can close the laptop and just re-run `npm run prebake`.
  if (!force) {
    const before = targets.length;
    targets = targets.filter(
      (c) => !(manifest[c.id] && existsSync(join(PUBLIC_WORLDS, c.id, 'world.spz'))),
    );
    const skipped = before - targets.length;
    if (skipped) console.log(`Skipping ${skipped} already-baked zone(s) (use --force to redo).`);
  }
  if (!targets.length) {
    console.log('Nothing to bake — all requested zones already exist.');
    return;
  }

  console.log(`Baking ${targets.length} world(s): ${targets.map((c) => c.id).join(', ')}`);
  console.log(`(each takes ~5 min; downloading ${full ? 'full-res' : '500k'} splats)`);

  for (const city of targets) {
    try {
      manifest[city.id] = await bakeCity(city, full);
      await writeFile(manifestPath, JSON.stringify(manifest, null, 2));
    } catch (err) {
      console.error(`  ✗ ${city.id} failed:`, err instanceof Error ? err.message : err);
    }
  }

  console.log(`\nManifest written: ${manifestPath}`);
  console.log(`Cities ready: ${Object.keys(manifest).join(', ') || '(none)'}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
