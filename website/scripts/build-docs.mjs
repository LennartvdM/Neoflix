#!/usr/bin/env node
/**
 * build-docs.mjs
 *
 * Transforms the `docs-content/` GitBook mirror into a set of JSON files that
 * the app can render natively, replacing the old iframe approach.
 *
 * Outputs:
 *   generated/docs-manifest.json     nav tree + slug metadata
 *   generated/docs/<slug>.json       compiled AST per page
 *   public/docs-assets/<name>            copied binary assets
 *
 * The script is run by `npm run prebuild` (and the top-level build.sh) so the
 * compiled output is always fresh on every deploy.
 *
 * This file is the filesystem half. The markdown → AST compiler itself
 * lives in lib/compile-docs.mjs, because the Studio runs the very same
 * code in the browser for its live preview.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  slugifyAssetName,
  pageSlugFromRelPath,
  compilePage,
  pageFileName,
  parseSummary,
} from "./lib/compile-docs.mjs";
import { buildTopology } from "../pages/toolbox/topology.js";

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
  const assetMap = new Map();
  try {
    const assetNames = await fs.readdir(ASSETS_SRC);
    for (const name of assetNames) {
      assetMap.set(name, slugifyAssetName(name));
    }
  } catch (err) {
    console.warn(`[build-docs] no .gitbook/assets dir (${err.message})`);
  }

  // 2. Walk markdown files, collect slug universe
  const mdFiles = (await walk(DOCS_SRC)).filter((f) => !f.startsWith(".gitbook/"));
  const pageSlugs = new Set(
    mdFiles.filter((f) => f.toLowerCase() !== "summary.md").map(pageSlugFromRelPath),
  );

  // 3. Clear previous page output
  await fs.rm(PAGES_OUT, { recursive: true, force: true });
  await fs.mkdir(PAGES_OUT, { recursive: true });

  // 4. Compile each page
  const pageMeta = {};
  const allPages = {};
  // Names of the .gitbook/assets files some page actually references.
  const usedAssetNames = new Set();
  for (const relPath of mdFiles) {
    if (relPath.toLowerCase() === "summary.md") continue;
    const abs = path.join(DOCS_SRC, relPath);
    const raw = await fs.readFile(abs, "utf8");
    const { slug, title, frontmatter, ast } = compilePage(raw, relPath, {
      assetMap,
      pageSlugs,
      usedAssets: usedAssetNames,
    });

    const outFile = pageFileName(slug);
    const compiled = { slug, title, frontmatter, ast };
    // Per-page file: read at build time by build-route-html.mjs for each
    // route's meta description.
    await fs.writeFile(path.join(PAGES_OUT, outFile), JSON.stringify(compiled));
    // ...and into the single bundle the CLIENT loads. One request when a
    // visitor enters /toolbox, then every page is in memory, so moving
    // between pages never waits on the network. Splitting this per page
    // meant each click paid a round trip.
    allPages[outFile] = compiled;

    pageMeta[slug] = {
      title,
      description: frontmatter.description || null,
      file: outFile,
      source: relPath,
    };
  }

  // 5. Parse SUMMARY.md for nav structure
  let navSections = [];
  try {
    const summary = await fs.readFile(path.join(DOCS_SRC, "SUMMARY.md"), "utf8");
    navSections = parseSummary(summary, pageSlugs);
  } catch (err) {
    console.warn(`[build-docs] no SUMMARY.md (${err.message})`);
  }

  // A level's page is headed with its name alone ("In Action"); out of
  // context — a browser tab, a search result — it needs its number too.
  for (const block of buildTopology(navSections)) {
    if (block.kind === "level" && pageMeta[block.slug]) pageMeta[block.slug].label = `Level ${block.number}: ${block.title}`;
  }

  // 6. Emit manifest + the single client-side page bundle
  await fs.writeFile(
    path.join(GENERATED_DIR, "docs-manifest.json"),
    JSON.stringify({ sections: navSections, pages: pageMeta }, null, 2),
  );
  await fs.writeFile(
    path.join(GENERATED_DIR, "docs-pages.json"),
    JSON.stringify(allPages),
  );

  // 7. Publish only the assets the compiled pages referenced. The output
  // dir is cleared first so nothing unreferenced can survive from an
  // earlier build.
  await fs.rm(ASSETS_OUT, { recursive: true, force: true });
  await fs.mkdir(ASSETS_OUT, { recursive: true });
  for (const name of usedAssetNames) {
    await fs.copyFile(path.join(ASSETS_SRC, name), path.join(ASSETS_OUT, assetMap.get(name)));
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
