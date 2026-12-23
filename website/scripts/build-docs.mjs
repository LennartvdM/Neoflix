#!/usr/bin/env node
/**
 * build-docs.mjs
 *
 * Transforms the toolbox's markdown in `docs-content/` (GitBook's dialect)
 * into JSON the app renders natively.
 *
 * Outputs:
 *   generated/docs-manifest.json     nav tree + slug metadata
 *   generated/docs-pages.json        every compiled page, one bundle (CLAUDE.md rule 12)
 *   public/docs-assets/<name>            copied binary assets
 *
 * The script is run by `npm run prebuild` (and the top-level build.sh) so the
 * compiled output is always fresh on every deploy.
 *
 * This file is the filesystem half. The markdown → AST compiler
 * (lib/compile-docs.mjs) and the step that turns a folder of pages into
 * the toolbox (lib/assemble-toolbox.mjs) are pure, because the Studio
 * runs the very same code in the browser for its previews.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { publishedNames } from "./lib/compile-docs.mjs";
import { withoutCameraData } from "./lib/camera-data.mjs";
import { assembleToolbox } from "./lib/assemble-toolbox.mjs";
import { kindsWithPage, latestSent } from "./lib/latest-sent.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEBSITE_ROOT = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(WEBSITE_ROOT, "..");
const DOCS_SRC = path.join(REPO_ROOT, "docs-content");
const GENERATED_DIR = path.join(WEBSITE_ROOT, "generated");
const PAGES_OUT = path.join(GENERATED_DIR, "docs");
const ASSETS_SRC = path.join(DOCS_SRC, ".gitbook", "assets");
const ASSETS_OUT = path.join(WEBSITE_ROOT, "public", "docs-assets");

// ---------------------------------------------------------------------------
// Filesystem
// ---------------------------------------------------------------------------

async function walk(dir, base = dir) {
  const out = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full, base)));
    else if (entry.isFile() && entry.name.endsWith(".md")) {
      out.push(path.relative(base, full).replace(/\\/g, "/"));
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Main pipeline
// ---------------------------------------------------------------------------

async function main() {
  try {
    await fs.access(DOCS_SRC);
  } catch {
    console.warn(`[build-docs] docs-content/ missing at ${DOCS_SRC}; skipping`);
    await fs.mkdir(PAGES_OUT, { recursive: true });
    await fs.writeFile(
      path.join(GENERATED_DIR, "docs-manifest.json"),
      JSON.stringify({ sections: [], pages: {} }, null, 2),
    );
    return;
  }

  // 1. Index assets into a name → safe-name map. Copying happens after
  // page compilation, so only assets a page actually references are
  // published (see usedAssetNames).
  let assetMap = new Map();
  try {
    const assetNames = await fs.readdir(ASSETS_SRC);
    assetMap = publishedNames(assetNames);
  } catch (err) {
    console.warn(`[build-docs] no .gitbook/assets dir (${err.message})`);
  }

  // 2. Read every markdown file
  const mdFiles = (await walk(DOCS_SRC)).filter((f) => !f.startsWith(".gitbook/"));
  const files = new Map();
  for (const relPath of mdFiles) files.set(relPath, await fs.readFile(path.join(DOCS_SRC, relPath), "utf8"));

  const sentIn = new Map();
  for (const { file } of kindsWithPage()) sentIn.set(file, await fs.readFile(path.join(REPO_ROOT, file), "utf8"));
  const latest = latestSent((file) => sentIn.get(file));

  // 3. Compile them and read the course out of SUMMARY.md — the same
  // function the Studio runs in the browser for its tab preview
  // (lib/assemble-toolbox.mjs), so the two cannot disagree. usedAssets:
  // the .gitbook/assets files some page actually references.
  const { manifest, pages: allPages, usedAssets: usedAssetNames, hasSummary } = assembleToolbox({ files, assetMap, latest });
  const navSections = manifest.sections;
  if (!hasSummary) console.warn("[build-docs] no SUMMARY.md");

  // 4. Per-page files: read at build time by build-route-html.mjs for
  // each route's meta description. (The CLIENT loads the single bundle
  // written below: one request when a visitor enters /toolbox, then every
  // page is in memory, so moving between pages never waits on the
  // network. Splitting it per page meant each click paid a round trip.)
  await fs.rm(PAGES_OUT, { recursive: true, force: true });
  await fs.mkdir(PAGES_OUT, { recursive: true });
  for (const [outFile, compiled] of Object.entries(allPages)) {
    await fs.writeFile(path.join(PAGES_OUT, outFile), JSON.stringify(compiled));
  }

  // 6. Emit manifest + the single client-side page bundle
  await fs.writeFile(
    path.join(GENERATED_DIR, "docs-manifest.json"),
    JSON.stringify(manifest, null, 2),
  );
  await fs.writeFile(
    path.join(GENERATED_DIR, "docs-pages.json"),
    JSON.stringify(allPages),
  );

  // 7. Publish only the assets the compiled pages referenced. The output
  // dir is cleared first so nothing unreferenced can survive from an
  // earlier build. What a camera wrote in a picture or a film (where it was
  // made, when) stays behind, however the file came in: camera-data.mjs.
  await fs.rm(ASSETS_OUT, { recursive: true, force: true });
  await fs.mkdir(ASSETS_OUT, { recursive: true });
  for (const name of usedAssetNames) {
    const bytes = await fs.readFile(path.join(ASSETS_SRC, name));
    const clean = withoutCameraData(new Uint8Array(bytes));
    if (clean.place) console.log(`[build-docs] ${name} says where it was made: taken out of the copy on the site. Replace the file itself in the Studio, under Files & media.`);
    if (!clean.followed) console.log(`[build-docs] ${name} doesn’t keep to the rules of its kind, so it may still say where it was made. Save it anew and replace it.`);
    await fs.writeFile(path.join(ASSETS_OUT, assetMap.get(name)), clean.bytes);
  }

  console.log(
    `[build-docs] ${mdFiles.length - 1} pages, ${navSections.length} nav sections, ` +
      `${usedAssetNames.size}/${assetMap.size} assets referenced and published`,
  );
}

main().catch((err) => {
  console.error("[build-docs] failed:", err);
  process.exit(1);
});
