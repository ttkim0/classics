/**
 * Vercel serverless function: GET /api/worldlabs/manifest
 * Returns the baked-world manifest (bundled at build time). The frontend also
 * falls back to the static /worlds/manifest.json, so this is belt-and-suspenders.
 */
import worlds from '../../public/worlds/manifest.json';

export default function handler(_req: any, res: any) {
  res.status(200).json({ worlds });
}
