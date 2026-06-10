import { Router } from 'express';
import { getSkin, buildAvatarPrompt, AVATAR_NEGATIVE_PROMPT } from '../../shared/skins';
import { uploadDataUrl, generateAvatar, removeBackground } from '../falai-client';

export const falaiRouter = Router();

/**
 * POST /api/falai/face-identity { faceImage: dataUrl, skinId: string }
 *   → { avatarUrl, cutoutUrl }
 * Generates the player wearing the chosen era's garb, with their own face
 * (fal-ai/flux-pulid), plus a best-effort transparent cutout for the 3rd-person
 * billboard. Takes ~15–30s.
 */
falaiRouter.post('/face-identity', async (req, res) => {
  const { faceImage, skinId } = (req.body ?? {}) as { faceImage?: string; skinId?: string };

  if (!faceImage || !skinId) {
    return res.status(400).json({ error: 'Missing faceImage or skinId' });
  }
  if (!process.env.FAL_API_KEY && !process.env.FAL_KEY) {
    return res.status(500).json({ error: 'FAL_API_KEY not configured' });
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
    res.json({ avatarUrl, cutoutUrl });
  } catch (err: any) {
    console.error('[falai] face-identity error:', err.message ?? err);
    res.status(500).json({ error: 'avatar generation failed', detail: err.message });
  }
});

/**
 * POST /api/falai/image-to-3d { imageUrl }
 * Reserved for turning the avatar into a 3D mesh (Hunyuan3D/Trellis). Not yet
 * wired — image→mesh characters don't rig/animate well, so 3rd-person currently
 * uses a billboard of the generated avatar instead.
 */
falaiRouter.post('/image-to-3d', async (_req, res) => {
  res.status(501).json({ error: 'Not implemented — using billboard avatars for now' });
});
