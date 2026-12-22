/**
 * movedGrants.js — someone keeps a page (core/grants.js), and that page gets
 * another address. What they keep goes with it.
 *
 * An address is a file's path, so to the list of someone's pages a moved page
 * looks the same as a deleted one, and the table of old addresses
 * (movedPages.js) has a row for both: a deleted page's leads to the page
 * above it. Following that row alone would hand a whole chapter to whoever
 * kept one page of it. So the row only names a candidate; the commit that took
 * the old file away has to show that the new one came in the same stroke, in
 * the same shape (a page, or a page that fronts a folder), from this page and
 * no other. In doubt nothing is followed, and an admin chooses.
 */
import { MOVED, readMoved, slugOf } from '../core/addresses.js';

const ROOT = 'docs-content/';
const isPage = (p) => p.startsWith(ROOT) && p.endsWith('.md') && !p.includes('/.') && p !== `${ROOT}SUMMARY.md`;
const slug = (p) => slugOf(p.slice(ROOT.length));
const fronts = (p) => p.endsWith('/README.md');
const MOST_MOVES = 10;

/**
 * Where the page `path` went between two states of the site, or null. `was`
 * and `is` have the paths of every file (a Set or a Map), `moved` the rows of
 * movedPages.js as they are today, so a page that moved again still matches.
 */
export function wentTo(path, { was, is, moved }) {
  if (!was.has(path) || is.has(path)) return null;
  const ends = (p) => (Object.hasOwn(moved, slug(p)) ? moved[slug(p)] : slug(p));
  const alike = (p) => isPage(p) && fronts(p) === fronts(path) && ends(p) === ends(path);
  const came = [...is.keys()].filter((p) => !was.has(p) && alike(p));
  const went = [...was.keys()].filter((p) => !is.has(p) && alike(p));
  return came.length === 1 && went.length === 1 ? came[0] : null;
}

/**
 * Today's paths of the pages in `pages` that aren't where they were:
 * Map(old → new), empty when all are, or when it can't be told.
 * `repo` reads the live site: files(sha), text(blob), lastTouched(path).
 */
export async function movedGrants(pages, repo) {
  const out = new Map();
  const live = await repo.files();
  if (!live || pages.every((p) => live.has(p)) || !live.has(MOVED)) return out;
  const table = await repo.text(live.get(MOVED).sha);
  if (!table) return out;
  const moved = readMoved(table);
  for (const page of pages) {
    let at = page;
    for (let n = 0; at && !live.has(at) && n < MOST_MOVES; n++) {
      const c = await repo.lastTouched(at);
      const [was, is] = c?.parent ? await Promise.all([repo.files(c.parent), repo.files(c.sha)]) : [];
      at = was && is ? wentTo(at, { was, is, moved }) : null;
    }
    if (at && at !== page && live.has(at)) out.set(page, at);
  }
  return out;
}
