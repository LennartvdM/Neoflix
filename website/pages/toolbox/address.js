/**
 * address.js — which address a page of docs-content/ answers at, and back.
 *
 * A page's address is its file path. The toolbox's pages stand under
 * /toolbox; the pages in the folder docs-content/pages/ are the site's own
 * (an About page, say), made in the Studio like any other, and stand at the
 * top of the site:
 *
 *   in-action/record.md  → /toolbox/in-action/record
 *   pages/about-us.md    → /about-us
 *
 * Everything that writes or reads such an address goes through here: the
 * site, its build and the Studio. Node-safe, imports nothing.
 */
const FOLDER = 'pages';
const TOP = `${FOLDER}/`;

/** The whole toolbox as one document (WholeToolbox.jsx) has an address among the toolbox's pages, so none of them can. */
export const PRINT_SLUG = 'print';

/** Is this one of the site's own pages, not one of the toolbox? */
export const isOwnPage = (slug) => String(slug ?? '').startsWith(TOP);

export function pathOf(slug) {
  if (isOwnPage(slug)) return `/${slug.slice(TOP.length)}`;
  return slug ? `/toolbox/${slug}` : '/toolbox';
}

/** The slug an address would have; null for the homepage. Whether there is such a page is the caller's to look up. */
export function slugAt(path) {
  let p = String(path || '').split(/[?#]/)[0].replace(/\/+$/, '');
  try {
    p = decodeURIComponent(p);
  } catch {
    /* a stray % */
  }
  if (p === '/toolbox') return '';
  if (p.startsWith('/toolbox/')) return p.slice('/toolbox/'.length);
  return p.length > 1 && p.startsWith('/') ? TOP + p.slice(1) : null;
}

/** Where a page's old address leads. A toolbox page that is gone leads to the toolbox, one of the site's own to the homepage. */
export const awayTo = (from, to) => (to === '' && isOwnPage(from) ? '/' : pathOf(to));

/** First words of an address that the site or its host needs for itself (every folder of public/ is one: test/own-pages.test.mjs). */
const NEEDED = ['toolbox', 'studio', 'studio-api', 'api', 'assets', 'docs-assets', 'fonts', 'papers', 'previews', 'videos', 'index', 'home', '404'];

/**
 * Slugs nobody may give a new page: the addresses the site's own code
 * answers (`routes`, the keys of ROUTE_META), those above, the older names
 * of toolbox pages (`legacy`: /Toolbox-Name), the printed toolbox, and the folder itself, or a
 * toolbox page called "Pages" would file its sub-pages here.
 */
export function neededSlugs(routes = [], legacy = []) {
  return [FOLDER, PRINT_SLUG, ...[...NEEDED.map((w) => `/${w}`), ...routes, ...legacy.map((k) => `/toolbox-${k}`)].filter((p) => p !== '/').map((p) => TOP + p.slice(1).toLowerCase())];
}
