#!/usr/bin/env bash
# Upload the Greek world assets (splats + colliders) to a Cloudflare R2 bucket
# so the deployed (Vercel) game can stream them. Skips the unused panoramas.
#
# Prereqs (one-time):
#   1. brew install rclone
#   2. rclone config   → create a remote named "r2" of type "Cloudflare R2"
#      using your R2 Access Key ID + Secret + account endpoint.
#      (NEVER paste those keys into chat — keep them in rclone's config.)
#
# Usage:
#   ./scripts/upload-worlds-to-r2.sh <bucket-name>
# Example:
#   ./scripts/upload-worlds-to-r2.sh diogenes-worlds
set -euo pipefail

BUCKET="${1:?Usage: upload-worlds-to-r2.sh <bucket-name>}"
REMOTE="${R2_REMOTE:-r2}"          # rclone remote name (override with R2_REMOTE=...)
SRC="$(cd "$(dirname "$0")/.." && pwd)/public/worlds"

echo "Uploading splats + colliders from $SRC"
echo "  → ${REMOTE}:${BUCKET}/worlds/  (panoramas skipped)"

rclone copy "$SRC" "${REMOTE}:${BUCKET}/worlds" \
  --include "*/world.spz" \
  --include "*/collider.glb" \
  --include "manifest.json" \
  --progress --transfers 8 --checkers 16

echo
echo "Done. Object keys look like:  worlds/athens/world.spz"
echo "Now set the Vercel env var:   VITE_ASSET_BASE = https://<your-public-r2-url>"
echo "(the public bucket base, e.g. https://pub-xxxxxxxx.r2.dev) and redeploy."
