/**
 * Thin client for the World Labs Marble "World API".
 *
 * Docs: https://docs.worldlabs.ai/api
 *   POST /marble/v1/worlds:generate         → starts an async operation
 *   GET  /marble/v1/operations/{id}         → poll until { done: true }
 *
 * Generation takes ~5 minutes, so this is meant to be driven by the prebake
 * script (offline), not on a hot request path. The completed operation returns
 * Gaussian-splat URLs (.spz at 100k/500k/full_res), a collider mesh, and a
 * panorama. We download the splat + collider so the game serves them locally
 * and never depends on signed URLs expiring.
 */

const BASE = 'https://api.worldlabs.ai/marble/v1';

export type MarbleModel = 'marble-1.1' | 'marble-1.1-plus';

export interface MarbleAssets {
  caption?: string;
  thumbnail_url?: string;
  splats?: { spz_urls?: { '100k'?: string; '500k'?: string; full_res?: string } };
  mesh?: { collider_mesh_url?: string };
  imagery?: { pano_url?: string };
}

export interface MarbleWorld {
  id: string;
  display_name?: string;
  assets: MarbleAssets;
  world_marble_url?: string;
  model?: string;
}

export interface MarbleOperation {
  operation_id: string;
  done: boolean;
  error?: { message?: string };
  response?: MarbleWorld;
}

function apiKey(): string {
  const key = process.env.WORLD_LABS_API_KEY;
  if (!key) throw new Error('WORLD_LABS_API_KEY not configured');
  return key;
}

function headers(): Record<string, string> {
  return { 'Content-Type': 'application/json', 'WLT-Api-Key': apiKey() };
}

/** Kick off generation. Returns the operation id to poll. */
export async function startGeneration(opts: {
  prompt: string;
  displayName: string;
  model?: MarbleModel;
}): Promise<string> {
  const res = await fetch(`${BASE}/worlds:generate`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      display_name: opts.displayName,
      model: opts.model ?? 'marble-1.1',
      world_prompt: { type: 'text', text_prompt: opts.prompt },
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`generate failed (${res.status}): ${body}`);
  }
  const op = (await res.json()) as MarbleOperation;
  if (!op.operation_id) {
    throw new Error(`generate response missing operation_id: ${JSON.stringify(op)}`);
  }
  return op.operation_id;
}

/** Fetch a single operation snapshot. */
export async function getOperation(operationId: string): Promise<MarbleOperation> {
  const res = await fetch(`${BASE}/operations/${operationId}`, { headers: headers() });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`getOperation failed (${res.status}): ${body}`);
  }
  return (await res.json()) as MarbleOperation;
}

/** Poll until the operation is done (or throws on error / timeout). */
export async function waitForWorld(
  operationId: string,
  opts: { intervalMs?: number; timeoutMs?: number; onTick?: (op: MarbleOperation) => void } = {},
): Promise<MarbleWorld> {
  const intervalMs = opts.intervalMs ?? 15_000;
  const timeoutMs = opts.timeoutMs ?? 20 * 60_000; // 20 min ceiling
  const start = Date.now();

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const op = await getOperation(operationId);
    opts.onTick?.(op);
    if (op.error) throw new Error(`generation error: ${op.error.message ?? 'unknown'}`);
    if (op.done) {
      if (!op.response) throw new Error('operation done but no response payload');
      return op.response;
    }
    if (Date.now() - start > timeoutMs) {
      throw new Error(`generation timed out after ${Math.round(timeoutMs / 60000)} min`);
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }
}

/** Convenience: start + wait. */
export async function generateWorld(opts: {
  prompt: string;
  displayName: string;
  model?: MarbleModel;
  onTick?: (op: MarbleOperation) => void;
}): Promise<MarbleWorld> {
  const id = await startGeneration(opts);
  return waitForWorld(id, { onTick: opts.onTick });
}
