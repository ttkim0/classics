import { Router } from 'express';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const charactersRouter = Router();

const __dirname = dirname(fileURLToPath(import.meta.url));
const MANIFEST = join(__dirname, '..', '..', 'public', 'characters', 'manifest.json');

/**
 * GET /api/characters/manifest
 * The baked 3D NPCs (model GLB + placement), populated by `npm run prebake:chars`.
 */
charactersRouter.get('/manifest', async (_req, res) => {
  if (!existsSync(MANIFEST)) return res.json({ characters: {} });
  try {
    const characters = JSON.parse(await readFile(MANIFEST, 'utf8'));
    res.json({ characters });
  } catch (err: any) {
    res.status(500).json({ error: 'failed to read character manifest', detail: err.message });
  }
});
