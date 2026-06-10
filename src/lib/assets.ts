/**
 * Resolve a world-asset path (splat / collider). By default assets are served
 * same-origin from /worlds/... (works in local dev and if assets are deployed
 * with the site). Set VITE_ASSET_BASE (e.g. a Cloudflare R2 / CDN base URL) to
 * serve the large .spz/.glb files from object storage instead — needed on hosts
 * like Vercel where the 300MB+ of splats can't live in the repo.
 *
 *   VITE_ASSET_BASE=https://assets.example.com  →  https://assets.example.com/worlds/athens/world.spz
 */
const BASE = ((import.meta as any).env?.VITE_ASSET_BASE ?? '').replace(/\/$/, '');

export function assetUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path; // already absolute
  return BASE + path;
}
