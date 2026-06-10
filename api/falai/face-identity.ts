/**
 * Vercel serverless function: POST /api/falai/face-identity { faceImage, skinId }
 * Generates the player's face in the chosen ancient garb (fal flux-pulid) +
 * a transparent cutout. Set FAL_API_KEY in the Vercel env (optional feature).
 */
// NOTE: .js extensions are required — Vercel compiles these to ESM, where
// extensionless relative imports fail at runtime (ERR_MODULE_NOT_FOUND).
import { getSkin, buildAvatarPrompt, AVATAR_NEGATIVE_PROMPT } from '../../shared/skins.js';
import { uploadDataUrl, generateAvatar, removeBackground } from '../../server/falai-client.js';

// fal avatar generation (upload → flux-pulid → birefnet) takes ~30–40s, which
// exceeds Vercel's default function timeout. 60s is the safe Pro max and is
// plenty of headroom (raise to 120–300 if your project has Fluid Compute).
export const maxDuration = 60;

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { faceImage, skinId } = (req.body ?? {}) as { faceImage?: string; skinId?: string };
  if (!faceImage || !skinId) return res.status(400).json({ error: 'Missing faceImage or skinId' });
  if (!process.env.FAL_API_KEY && !process.env.FAL_KEY) {
    return res.status(500).json({ error: 'FAL_API_KEY not configured (set it in Vercel env)' });
  }
  const skin = getSkin(skinId);
  if (!skin) return res.status(404).json({ error: `Unknown skin: ${skinId}` });

  try {
    const referenceImageUrl = await uploadDataUrl(faceImage);
    const avatarUrl = await generateAvatar({
      referenceImageUrl,
      prompt: buildAvatarPrompt(skin),
      negativePrompt: AVATAR_NEGATIVE_PROMPT,
    });
    const cutoutUrl = await removeBackground(avatarUrl);
    res.status(200).json({ avatarUrl, cutoutUrl });
  } catch (err: any) {
    console.error('[api/falai] error:', err?.message ?? err);
    res.status(500).json({ error: 'avatar generation failed', detail: err?.message });
  }
}
