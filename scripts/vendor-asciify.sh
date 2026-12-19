#!/usr/bin/env bash
# Rebuilds assets/vendor/asciify/ from the published asciify-engine package.
#
# The site itself stays dependency-free: build.py only copies these files.
# Node is needed here, once, when you want to update the engine.
#
#   ./scripts/vendor-asciify.sh            # latest version
#   ./scripts/vendor-asciify.sh 5.1.36     # a pinned version
set -euo pipefail

VERSION="${1:-latest}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/assets/vendor/asciify"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

cd "$WORK"
npm init -y >/dev/null
npm install --no-audit --no-fund "asciify-engine@$VERSION" esbuild >/dev/null

# Only what the site uses: background() and the Topographic preset.
echo "export { background, topographic } from 'asciify-engine/kit';" > entry.js

rm -rf "$OUT"
npx esbuild entry.js --bundle --format=esm --splitting --minify --target=es2020 \
  --outdir="$OUT" --entry-names=asciify-kit --chunk-names='asciify-[hash]'
cp node_modules/asciify-engine/LICENSE "$OUT/LICENSE"
node -p "'asciify-engine ' + require('asciify-engine/package.json').version" > "$OUT/VERSION"

echo "Vendored $(cat "$OUT/VERSION") into $OUT"
