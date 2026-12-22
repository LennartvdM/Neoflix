/**
 * grants.js — someone who may change certain pages of the toolbox and
 * nothing else: a hospital that keeps its own page, a co-author of one
 * chapter. An admin chooses the pages (Settings → People), the account
 * keeps them (server/accounts.js) and the gate holds the person to them
 * (server/gate.js); the Studio reads this same file to show only those.
 *
 * `pages` is a list of files, or null for someone who may change the whole
 * site. A page that fronts a folder (its README.md) brings the pages in that
 * folder along. The gate reads this in Node: no browser here.
 */
const ROOT = 'docs-content/';
const ASSETS = `${ROOT}.gitbook/assets/`;
const FRONT = 'README.md';
export const MAX_PAGES = 20;

const isPage = (path) => path.startsWith(ROOT) && path.endsWith('.md') && !path.includes('/.') && path !== `${ROOT}SUMMARY.md`;

/** Can this be given to someone? A page of the toolbox, by its plain path. */
export const isGrantable = (path) =>
  typeof path === 'string' && path.length <= 300 && isPage(path) && !/[\\\0]/.test(path) && path.split('/').every((s) => s && s !== '.' && s !== '..');

/** The folder that comes with a page, or null. The toolbox's own front page brings nothing along. */
export const folderOf = (path) => (path.endsWith(`/${FRONT}`) && path !== ROOT + FRONT ? path.slice(0, -FRONT.length) : null);

/** Is this page among the pages someone was given? */
export const covers = (pages, path) => !pages || (isPage(path) && pages.some((p) => p === path || (folderOf(p) && path.startsWith(folderOf(p)))));

/**
 * May someone with these pages do this to a file? `was` and `is` say whether
 * it was there before and is there after. Their pages they may change, not
 * add or take away: the tree of pages is somebody else's. A picture or a
 * file they may add, never replace or remove, since other pages may show it.
 */
export function mayTouch(pages, path, { was, is }) {
  if (!pages) return true;
  if (path.startsWith(ASSETS)) return !was && is;
  return was && is && covers(pages, path);
}

/** Does going from one list to another give someone anything they didn't have? */
export const widens = (from, to) => !!from && (!to || to.some((p) => !covers(from, p)));

/** A list as it is kept: each page once, none that another already brings along. null: the whole site. */
export function tidyPages(pages) {
  if (pages == null) return null;
  const once = [...new Set(pages)];
  return once.filter((p) => !once.some((q) => q !== p && covers([q], p))).sort();
}
