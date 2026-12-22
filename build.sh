#!/usr/bin/env bash
set -e

echo "=== site build ==="

OUT="dist"
rm -rf "$OUT"

# docs-content/ is the toolbox: ordinary tracked files, edited in the Studio
# or by hand (CLAUDE.md rule 1).

cd website
# Strict install: if the lockfile and package.json disagree, fail loudly
# instead of silently resolving fresh versions on a production build.
npm ci --prefer-offline
# A new site that hasn't written down its address and repository gets them
# from the host, for this build only. Does nothing once they are filled in.
node scripts/fill-in.mjs
# Transform docs-content/ → compiled AST JSON + assets
node scripts/build-docs.mjs
# Bundle public/papers/*.pdf → one archive + its manifest
node scripts/build-publications-zip.mjs
npx vite build --outDir "../$OUT"
# Give each route its own HTML head (+ sitemap, robots.txt). Must run
# after vite build — it rewrites the emitted index.html per route.
node scripts/build-route-html.mjs --out "../$OUT"
# Post-build assertions: og image present, every route emitted,
# sitemap/404/_redirects/fonts in place. Fails the deploy if not.
node scripts/smoke-check.mjs --out "../$OUT"
cd ..

echo "=== Build complete → $OUT/ ==="
ls -la "$OUT/"
