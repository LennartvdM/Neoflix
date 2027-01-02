#!/usr/bin/env bash
set -e

echo "=== neoflix.care build ==="

OUT="dist"
rm -rf "$OUT"

# docs-content/ is mirrored into this repo by a GitHub Action in
# LennartvdM/NFLX-nieuwe-structuur (.github/workflows/mirror.yml).
# It lives here as regular tracked files. Do not edit by hand.

cd website
# Strict install: if the lockfile and package.json disagree, fail loudly
# instead of silently resolving fresh versions on a production build.
npm ci --prefer-offline
# Transform docs-content/ (GitBook mirror) → compiled AST JSON + assets
node scripts/build-docs.mjs
# The papers as readings / synopses → generated/readings-index.json
node scripts/build-readings.mjs
# The library's integrity: links, paths, addresses, layouts (fails fast,
# naming what broke — e.g. a toolbox page renamed in GitBook)
node scripts/system-check.mjs
# What stands under the answers of the second layer: passages word for word,
# sources that lead somewhere, tables that are square
node scripts/wider-more.mjs
# And no words on them send somebody to the old site for what they need
node scripts/own-parts.mjs
# Who comes by an address of the site from before gets to its page here
node framer/moved.mjs --check
# The figures on those pages: each stands at a part that is there, and is drawn after words that still are
node scripts/figures-check.mjs
# The travelling map is laid out by rules: nothing on it may overlap, and
# what comes up round a station must fit the window at every depth
node scripts/travelling-look.mjs --check
node scripts/travelling-check.mjs
node scripts/travelling-near.mjs
# What can be clicked in the film leads to a part of a page that is there
node scripts/travelling-leads.mjs
# One gesture on it is one step, on recorded trackpads and mice
node scripts/travelling-gestures.mjs
# Whoever walks the hospital's corridors walks round everyone in them
node scripts/travelling-corridors.mjs
# They have real colours on film, all of them, and the cast is as it is in Leiden
node scripts/travelling-cast.mjs
# And whether a machine that cannot keep up gives up the right things
node scripts/travelling-pace.mjs
# And that it holds on to nothing: what lies on the graphics card, slide after slide.
node scripts/travelling-memory.mjs
# Bundle public/papers/*.pdf → one archive + its manifest
node scripts/build-publications-zip.mjs
# The sheets one adapts, as Word files to write in → public/sheets/*.docx
node scripts/build-sheets-word.mjs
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
