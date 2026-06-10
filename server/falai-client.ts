/**
 * fal.ai client wrapper.
 *
 *  - uploadDataUrl: push the webcam capture (a data: URL) to fal storage and
 *    get back a hosted URL to use as the identity reference.
 *  - generateAvatar: fal-ai/flux-pulid — identity-preserving generation, so the
 *    player's own face appears wearing the chosen ancient garb.
 *  - removeBackground: best-effort cutout (fal-ai/birefnet) so the avatar can be
 *    used as a clean billboard sprite in 3rd-person; falls back to the original.
 *
 * Auth: SDK defaults to FAL_KEY; we also accept FAL_API_KEY (our .env name).
 */
import { fal } from '@fal-ai/client';

let configured = false;
function ensureConfigured(): void {
  const key = process.env.FAL_API_KEY || process.env.FAL_KEY;
  if (!key) throw new Error('FAL_API_KEY not configured');
  if (!configured) {
    fal.config({ credentials: key });
    configured = true;
  }
}

export async function uploadDataUrl(dataUrl: string): Promise<string> {
  ensureConfigured();
  const m = dataUrl.match(/^data:(.+?);base64,(.*)$/s);
  if (!m) throw new Error('faceImage is not a base64 data URL');
  const buf = Buffer.from(m[2], 'base64');
  const file = new File([buf], 'face.jpg', { type: m[1] || 'image/jpeg' });
  return await fal.storage.upload(file);
}

export async function generateAvatar(opts: {
  referenceImageUrl: string;
  prompt: string;
  negativePrompt?: string;
}): Promise<string> {
  ensureConfigured();
  const res = await fal.subscribe('fal-ai/flux-pulid', {
    input: {
      prompt: opts.prompt,
      reference_image_url: opts.referenceImageUrl,
      negative_prompt: opts.negativePrompt ?? '',
      image_size: 'portrait_4_3',
      num_inference_steps: 20,
      guidance_scale: 4,
      id_weight: 1,
      true_cfg: 1,
    },
  });
  const url = (res as any)?.data?.images?.[0]?.url;
  if (!url) throw new Error('flux-pulid returned no image');
  return url;
}

/** Text → full-body character image (flux/dev). Used for NPC reference art. */
export async function generateImage(opts: { prompt: string; imageSize?: string }): Promise<string> {
  ensureConfigured();
  const res = await fal.subscribe('fal-ai/flux/dev', {
    input: {
      prompt: opts.prompt,
      image_size: (opts.imageSize ?? 'portrait_4_3') as any,
      num_inference_steps: 28,
      guidance_scale: 3.5,
      num_images: 1,
    },
  });
  const url = (res as any)?.data?.images?.[0]?.url;
  if (!url) throw new Error('flux/dev returned no image');
  return url;
}

/** Image → 3D GLB mesh (trellis). Returns the GLB URL. */
export async function imageTo3D(imageUrl: string): Promise<string> {
  ensureConfigured();
  const res = await fal.subscribe('fal-ai/trellis', {
    input: {
      image_url: imageUrl,
      // The API expects a number here even though the SDK types say string.
      texture_size: 1024 as any,
      mesh_simplify: 0.95,
    },
  });
  const url = (res as any)?.data?.model_mesh?.url;
  if (!url) throw new Error('trellis returned no mesh');
  return url;
}

export async function removeBackground(imageUrl: string): Promise<string | null> {
  try {
    ensureConfigured();
    const res = await fal.subscribe('fal-ai/birefnet', { input: { image_url: imageUrl } });
    return (res as any)?.data?.image?.url ?? null;
  } catch (err) {
    console.warn('[falai] background removal failed (using original):', err instanceof Error ? err.message : err);
    return null;
  }
}
