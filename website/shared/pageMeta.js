/**
 * pageMeta.js — the title, description, canonical address and share
 * image of any page, worked out from the site's own words in
 * routeMeta.js, the toolbox's manifest and the papers' records.
 *
 * Two things read it and must never disagree: hooks/useDocumentMeta.js,
 * as someone moves through the site, and scripts/build-route-html.mjs,
 * which writes a real HTML file per route. The second is plain Node, so
 * nothing here may import JSON, touch import.meta.env, or use a Vite
 * glob. Page data arrives as an argument instead.
 */
import { shortAuthors, yearOf } from '../pages/publications/paper.js';
import { SITE_NAME, SITE_URL, TOOLBOX_NAME } from '../site.config.js';
import { isClosed } from './contributions.js';
import { PRINT_SLUG, isOwnPage, slugAt } from '../pages/toolbox/address.js';
import { OG_IMAGE_ALT, ROUTE_META } from './routeMeta.js';
import { say } from './say.js';

export const DEFAULT_OG_IMAGE = '/og-preview.png';

// Google renders about this much of a description; longer isn't
// penalised, it's just not shown.
const DESCRIPTION_LIMIT = 158;
// Below this, an authored description is treated as a subtitle rather
// than a description, and the page's opening paragraph is added to it.
const SUBSTANTIAL_DESCRIPTION = 80;

/** Trim to a whole word, so a description never ends mid-syllable. */
export function clampDescription(text, limit = DESCRIPTION_LIMIT) {
  const flat = String(text || '').replace(/\s+/g, ' ').trim();
  if (flat.length <= limit) return flat;
  const cut = flat.slice(0, limit);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > limit * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,;:.\s]+$/, '')}…`;
}

/** "Review in Frontiers in Pediatrics (2022), by Heesters V, Witlox R, van Zanten HA, et al." */
function paperFacts(paper) {
  const year = yearOf(paper);
  const by = paper.authors?.length ? `, ${say('by {who}', { who: shortAuthors(paper) })}` : '';
  return `${say('{type} in', { type: say(paper.type || 'Paper') })} ${paper.journal}${year ? ` (${year})` : ''}${by}`.replace(/\.?$/, '.');
}

/**
 * Meta for one toolbox page, or one of the site's own pages (address.js).
 *
 * `page` is an entry from the docs manifest ({ title, label?, description }).
 * Only 14 of the 74 pages carry a description of their own, so the rest
 * fall back to their opening paragraph — passed in as `leadText` by
 * whichever caller has the compiled page to hand. A page with neither
 * still gets something specific to itself rather than the site default,
 * because 60 identical descriptions is its own SEO problem.
 */
export function toolboxRouteMeta(slug, page, leadText) {
  // `label` is a level's page: "Level 2: In Action" (build-docs.mjs).
  const title = page?.label || page?.title || 'Toolbox';
  const place = isOwnPage(slug) ? SITE_NAME : TOOLBOX_NAME;
  const authored = String(page?.description || '').trim();
  const lead = String(leadText || '').trim();

  // Front matter wins when it's substantial. Several pages carry a
  // two-word label instead ("LUMC example", "Practical guidance") that
  // reads well as a subtitle but is too short — and too repeated, four
  // pages share one of them — to work as a description by itself, so
  // those keep the label and gain the opening paragraph behind it.
  let description;
  if (authored.length >= SUBSTANTIAL_DESCRIPTION) description = authored;
  else if (authored && lead) description = `${authored} — ${lead}`;
  else {
    description =
      authored ||
      lead ||
      (isOwnPage(slug) ? say('{title}, on {site}.', { title, site: SITE_NAME }) : say('{title}, in the {toolbox}.', { title, toolbox: TOOLBOX_NAME }));
  }

  return {
    title: slug ? `${title} | ${place}` : ROUTE_META['/toolbox'].title,
    description: clampDescription(description),
  };
}

/** Absolute canonical URL for a path. */
export function canonicalUrl(pathname) {
  const clean = `/${String(pathname || '/').replace(/^\/+/, '').replace(/\/+$/, '')}`;
  return clean === '/' ? `${SITE_URL}/` : `${SITE_URL}${clean}`;
}

/**
 * Resolve any pathname to its meta. `docsPages` is the manifest's page
 * map; `leadTextFor` is an optional (slug) => string used only when a
 * toolbox page has no description of its own.
 */
export function resolveRouteMeta(pathname, { docsPages, leadTextFor, resolveSlug, paperFor } = {}) {
  const path = normalizePath(pathname);

  // A paper's own page is described by the paper, not by the index it
  // sits under: its real title, and its abstract's opening as the
  // description, so a search result shows the study rather than the site.
  // A paper whose abstract isn't reproduced here is described by its
  // facts instead ("Original research in … (2024), by …").
  if (path.startsWith('/publications/') && paperFor) {
    const paper = paperFor(path.slice('/publications/'.length));
    if (paper) {
      return withDefaults(
        {
          title: `${paper.title} | ${SITE_NAME}`,
          description: clampDescription(paper.abstract || paperFacts(paper)),
        },
        path
      );
    }
    return withDefaults(ROUTE_META['/publications'], path);
  }

  if (path.startsWith('/toolbox')) {
    const raw = path.slice('/toolbox'.length).replace(/^\/+/, '');
    const slug = resolveSlug ? resolveSlug(raw) : raw;
    const page = docsPages ? docsPages[slug] : null;
    // The toolbox's words again, in one document: search engines go to the toolbox itself.
    // Its title is the name a browser gives the PDF.
    if (!page && slug === PRINT_SLUG) return withDefaults({ ...ROUTE_META['/toolbox'], title: TOOLBOX_NAME, canonicalPath: '/toolbox' }, path);
    // An unknown slug renders the toolbox shell, so describe that
    // rather than inventing a page that doesn't exist.
    if (!page && slug) return withDefaults(ROUTE_META['/toolbox'], path);
    return withDefaults(toolboxRouteMeta(slug, page, leadTextFor ? leadTextFor(slug) : ''), path);
  }

  // A page of the site's own, made in the Studio.
  const own = ROUTE_META[path] ? null : slugAt(path);
  if (own && docsPages?.[own]) return withDefaults(toolboxRouteMeta(own, docsPages[own], leadTextFor ? leadTextFor(own) : ''), path);

  return withDefaults((!isClosed(path) && ROUTE_META[path]) || ROUTE_META['/'], path);
}

export function normalizePath(pathname) {
  const p = String(pathname || '/').split(/[?#]/)[0];
  const trimmed = p.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

function withDefaults(meta, path) {
  return {
    path,
    title: meta.title || SITE_NAME, // someone emptied it in the Studio
    description: clampDescription(meta.description),
    canonical: canonicalUrl(meta.canonicalPath || path),
    image: `${SITE_URL}${meta.image || DEFAULT_OG_IMAGE}`,
    imageAlt: meta.imageAlt || OG_IMAGE_ALT,
  };
}

/** Every path the build should emit a real HTML file and sitemap entry for. */
export function staticRoutePaths() {
  return Object.keys(ROUTE_META).filter((path) => !isClosed(path));
}
