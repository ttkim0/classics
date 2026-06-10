import { Router } from 'express';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startGeneration, getOperation } from '../worldlabs-client';

export const worldlabsRouter = Router();

const __dirname = dirname(fileURLToPath(import.meta.url));
const MANIFEST = join(__dirname, '..', '..', 'public', 'worlds', 'manifest.json');

/**
 * GET /api/worldlabs/manifest
 * The list of pre-baked, locally-cached worlds the frontend can load instantly.
 * Populated by `npm run prebake`.
 */
worldlabsRouter.get('/manifest', async (_req, res) => {
  if (!existsSync(MANIFEST)) return res.json({ worlds: {} });
  try {
    const worlds = JSON.parse(await readFile(MANIFEST, 'utf8'));
    res.json({ worlds });
  } catch (err: any) {
    res.status(500).json({ error: 'failed to read manifest', detail: err.message });
  }
});

/**
 * POST /api/worldlabs/generate { prompt, displayName? }  → { operationId }
 * GET  /api/worldlabs/operations/:id                     → { done, response }
 *
 * Live generation is exposed for experimentation, but note it takes ~5 minutes —
 * gameplay uses the pre-baked manifest instead. These let the frontend (or a
 * future "type any place" travel bar) kick off and watch a generation.
 */
worldlabsRouter.post('/generate', async (req, res) => {
  const { prompt, displayName, model } = req.body ?? {};
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Missing prompt' });
  }
  try {
    const operationId = await startGeneration({
      prompt,
      displayName: displayName ?? 'Call of Diogenes world',
      model,
    });
    res.json({ operationId });
  } catch (err: any) {
    res.status(500).json({ error: 'generate failed', detail: err.message });
  }
});

worldlabsRouter.get('/operations/:id', async (req, res) => {
  try {
    const op = await getOperation(req.params.id);
    res.json(op);
  } catch (err: any) {
    res.status(500).json({ error: 'poll failed', detail: err.message });
  }
});
