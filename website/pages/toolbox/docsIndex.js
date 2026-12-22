// docsIndex.js
// Single entry point for the compiled docs (written by build-docs.mjs).
// Exposes nav tree, per-slug metadata, page loader, and legacy-slug
// compatibility for PascalDashCase slugs from legacy content links.
import manifest from '../../generated/docs-manifest.json';
import legacySlugMap from './legacySlugMap';
import { MOVED_PAGES } from './movedPages';
import { buildTopology, nameOf } from './topology';
import { slugAt } from './address.js';

// What the toolbox is made of. For every visitor these are set once, from
// the build's manifest, and never change. They are `let` for one reader
// only: the editor, whose preview tab is handed her working version by
// the Studio (showDraft, below) — the importers' bindings follow.
export let navSections; //  the table of contents, as SUMMARY.md has it
export let pageMeta; //     slug → { title, label?, description, file, source }, the site's own pages included (address.js)
export let orderedSlugs; // every page in reading order: previous/next, search
export let topology; //     the toolbox as a course — levels, phases, chapters (topology.js)
let ownPages; // the site's own pages, as SUMMARY.md nests them: no part of the toolbox's navigation
let navTitles;

function adopt(from) {
  navSections = from.sections || [];
  pageMeta = from.pages || {};
  ownPages = from.own || [];
  const order = [];
  const walk = (items) => {
    for (const item of items || []) {
      if (item.slug != null) order.push(item.slug);
      if (item.children && item.children.length) walk(item.children);
    }
  };
  for (const section of navSections) walk(section.items);
  orderedSlugs = order;
  topology = buildTopology(navSections);
  navTitles = new Map(order.map((slug) => [slug, nameOf(topology, slug)]));
}
adopt(manifest);

// The compiled page ASTs, as ONE lazily-imported bundle (built by
// scripts/build-docs.mjs). Two failure modes to avoid, and this sits
// between them:
//   - eager-importing them put the entire toolbox in the main chunk, so
//     every visitor on every route downloaded all 74 pages;
//   - splitting them per page put a network round trip in front of every
//     click inside the toolbox, which made the docs visibly reload.
// One bundle, fetched when a visitor actually enters /toolbox, then
// every page is in memory and navigation is instant.
let pagesPromise = null;
let pagesByFile = null;

export function loadPages() {
  if (pagesByFile) return Promise.resolve(pagesByFile);
  if (!pagesPromise) {
    pagesPromise = import('../../generated/docs-pages.json')
      .then((mod) => {
        pagesByFile = mod.default || mod;
        return pagesByFile;
      })
      .catch((err) => {
        // Let a later attempt retry rather than caching the failure.
        pagesPromise = null;
        throw err;
      });
  }
  return pagesPromise;
}

/** True once the page bundle is in memory (so getPage can resolve). */
export function pagesReady() {
  return pagesByFile != null;
}

export function getPage(slug) {
  const normalized = normalizeSlug(slug);
  const meta = pageMeta[normalized];
  if (!meta || !pagesByFile) return null;
  const compiled = pagesByFile[meta.file];
  if (!compiled) return null;
  return { ...compiled, meta, slug: normalized };
}

/** Await the bundle, then resolve one page. */
export async function loadPage(slug) {
  await loadPages();
  return getPage(slug);
}

/** True when the slug names a real page (loaded or not). */
export function hasPage(slug) {
  return Boolean(pageMeta[normalizeSlug(slug)]);
}

export function resolveSlug(input) {
  if (!input) return '';
  // Accept leading/trailing slashes, URL-encoded, addresses a page has
  // moved away from, and legacy PascalDash slugs.
  let s = decoded(input).trim().replace(/^\/+|\/+$/g, '');
  if (s === '') return '';
  if (pageMeta[s]) return s;
  const moved = MOVED_PAGES[s] ?? MOVED_PAGES[s.toLowerCase()];
  if (moved != null) return moved;
  const legacy = legacySlugMap[s] ?? legacySlugMap[s.toLowerCase()];
  if (legacy != null) return legacy;
  // Case-insensitive full-path match (handles /Toolbox/welcome vs /toolbox/welcome)
  const lower = s.toLowerCase();
  const ciHit = Object.keys(pageMeta).find((k) => k.toLowerCase() === lower);
  if (ciHit) return ciHit;
  return s; // unchanged — lookup will fail and surface a 404
}

const decoded = (s) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s; // a stray %
  }
};

export function normalizeSlug(slug) {
  if (slug == null) return '';
  return String(slug).replace(/^\/+|\/+$/g, '');
}

// What the toolbox calls each page: its counted number and its title
// ("5.1 Obtain Consent", "Level 2 · In Action"). Anything that points AT
// a page — search, previous/next, page links — uses this name, so it can
// be found in the navigation under the same words.
export function navTitle(slug) {
  return navTitles.get(slug) ?? pageMeta[slug]?.title ?? '';
}

/** The pages right under a page, in the navigation's order. */
export function childrenOf(slug) {
  const find = (items) => {
    for (const item of items || []) {
      if (item.slug === slug) return item;
      const hit = find(item.children);
      if (hit) return hit;
    }
    return null;
  };
  for (const items of [ownPages, ...navSections.map((s) => s.items)]) {
    const hit = find(items);
    if (hit) return (hit.children || []).map((c) => c.slug).filter((s) => s != null && pageMeta[s]);
  }
  return [];
}

/** The pages above one of the site's own pages: [{ slug, title }], from the top. */
export function ownTrail(slug) {
  const walk = (items, chain) => {
    for (const item of items || []) {
      if (item.slug === slug) return chain;
      const hit = walk(item.children, [...chain, item]);
      if (hit) return hit;
    }
    return null;
  };
  return walk(ownPages, []) || [];
}

/** The site's own pages that are to stand in the bar at the top and in the phone's dock: [{ slug, title }]. */
export const menuPages = () => ownPages.filter((p) => pageMeta[p.slug]?.menu).map((p) => ({ slug: p.slug, title: p.title }));

/** Does this address open inside the site as a page of docs-content/? */
export const isPageHref = (href) => /^\/toolbox(?:[/#?]|$)/.test(href || '') || (/^\/(?!\/)/.test(href || '') && hasPage(slugAt(href)));

export function neighbors(slug) {
  const i = orderedSlugs.indexOf(slug);
  if (i === -1) return { prev: null, next: null };
  return {
    prev: i > 0 ? orderedSlugs[i - 1] : null,
    next: i < orderedSlugs.length - 1 ? orderedSlugs[i + 1] : null,
  };
}

// ---------------------------------------------------------------------------
// The Studio's tab preview
//
// The editor can open the real site in a browser tab and see her working
// version in it (pages/toolbox/draftPreview.js listens for it; nothing
// here runs for a visitor). showDraft swaps the toolbox for the version
// she is editing; components that hold on to something derived from it
// re-read when toolboxVersion changes:
//
//   const version = useSyncExternalStore(watchToolbox, toolboxVersion);
// ---------------------------------------------------------------------------

let version = 0;
const watchers = new Set();

export function watchToolbox(fn) {
  watchers.add(fn);
  return () => watchers.delete(fn);
}

export const toolboxVersion = () => version;

/** Replace the toolbox with `manifest` and `pages`, shaped as the build writes them. */
export function showDraft({ manifest: draft, pages }) {
  adopt(draft);
  pagesByFile = pages;
  pagesPromise = Promise.resolve(pages);
  version += 1;
  for (const fn of [...watchers]) fn();
}
