/**
 * assemble-toolbox.mjs — a folder of markdown in, the whole toolbox out.
 *
 * Takes the text of every file in docs-content/ and returns exactly what
 * the reader loads: the manifest (the course from SUMMARY.md, and each
 * page's title and description) and the compiled pages. Like
 * compile-docs.mjs it touches no disk and no Node built-in, because it
 * runs in two places that must never disagree:
 *
 *   - scripts/build-docs.mjs, at build time, which writes the result to
 *     generated/ for the public site;
 *   - the Studio, in the browser, which hands the result to a real
 *     /toolbox tab so the editor sees her working version in the site
 *     itself (studio/app/lib/tabPreview.js → pages/toolbox/draftPreview.js).
 *
 * `files` is a Map of path-inside-docs-content → text, SUMMARY.md
 * included. `cache` (optional, a Map the caller keeps) makes a second
 * call cheap: a page whose text hasn't changed is not compiled again —
 * and keeps its object identity, so a caller can tell what changed.
 * `latest`: what the people of a page sent in last (latest-sent.mjs).
 */
import { compilePage, normalizeAssetUrl, pageFileName, pageSlugFromRelPath, parseSummary } from "./compile-docs.mjs";
import { buildTopology } from "../../pages/toolbox/topology.js";
import { newsOf } from "../../pages/toolbox/news.js";
import { isOwnPage } from "../../pages/toolbox/address.js";
import { say } from "../../shared/say.js";

const isSummary = (rel) => rel.toLowerCase() === "summary.md";
const isPage = (rel) => rel.endsWith(".md") && !isSummary(rel) && !rel.startsWith(".gitbook/");

/**
 * The table of contents without the site's own pages (address.js). They are
 * kept in SUMMARY.md with the rest, which is how the Studio makes, renames
 * and moves them, but they are no part of the toolbox.
 */
function apart(all) {
  const own = [];
  const keep = (items) => items.flatMap((item) => (isOwnPage(item.slug) ? (own.push(item), []) : [{ ...item, children: keep(item.children) }]));
  const sections = all.map((s) => ({ ...s, items: keep(s.items) })).filter((s, i) => s.items.length || !all[i].items.length);
  return { sections, own };
}

export function assembleToolbox({ files, assetMap = new Map(), assetUrl, cache, onError, latest = {} }) {
  const rels = [...files.keys()].filter(isPage);
  const pageSlugs = new Set(rels.map(pageSlugFromRelPath));

  // A page's links resolve against the set of pages, and its images
  // against the set of assets: when either set changes, every page is
  // compiled afresh.
  const world = `${[...pageSlugs].sort().join("\n")}\n\n${[...assetMap.keys()].sort().join("\n")}`;
  if (cache && cache.get("\0world") !== world) {
    cache.clear();
    cache.set("\0world", world);
  }

  const pageMeta = {};
  const pages = {};
  const usedAssets = new Set();
  for (const rel of rels) {
    const raw = files.get(rel);
    let hit = cache?.get(rel);
    if (!hit || hit.raw !== raw) {
      const used = new Set();
      try {
        const { slug, title, frontmatter, ast } = compilePage(raw, rel, { assetMap, pageSlugs, usedAssets: used, assetUrl });
        const cover = normalizeAssetUrl(String(frontmatter.cover || ""), assetMap, { usedAssets: used, assetUrl });
        hit = { raw, used, cover, compiled: { slug, title, frontmatter, ast } };
      } catch (err) {
        if (!onError) throw err;
        onError(rel, err);
        continue;
      }
      cache?.set(rel, hit);
    }
    for (const name of hit.used) usedAssets.add(name);
    const { compiled } = hit;
    const file = pageFileName(compiled.slug);
    pages[file] = compiled;
    const news = newsOf(compiled.frontmatter);
    pageMeta[compiled.slug] = {
      title: compiled.title,
      description: compiled.frontmatter.description || null,
      file,
      source: rel,
      ...(hit.cover ? { cover: hit.cover } : {}),
      ...(news ? { news } : {}),
      ...(isOwnPage(compiled.slug) && compiled.frontmatter.menu === true ? { menu: true } : {}),
      ...(latest[compiled.slug] ? { latest: latest[compiled.slug] } : {}),
    };
  }

  const summaryRel = [...files.keys()].find(isSummary);
  const { sections, own } = apart(summaryRel ? parseSummary(files.get(summaryRel), pageSlugs) : []);

  // A level's page is headed with its name alone ("In Action"); out of
  // context — a browser tab, a search result — it needs its number too.
  for (const block of buildTopology(sections)) {
    if (block.kind === "level" && pageMeta[block.slug]) pageMeta[block.slug].label = `${say('Level {n}', { n: block.number })}: ${block.title}`;
  }

  return { manifest: { sections, pages: pageMeta, ...(own.length ? { own } : {}) }, pages, usedAssets, hasSummary: summaryRel != null };
}
