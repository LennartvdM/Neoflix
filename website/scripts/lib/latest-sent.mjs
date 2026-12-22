/**
 * latest-sent.mjs — for a page of the toolbox that belongs to a hospital, a
 * ward or a person: the newest thing they sent in (site.contributions.js).
 * What was sent in keeps their page's address in `page`; the page above
 * shows it beside theirs (pages/toolbox/blocks/PageList.jsx).
 *
 * Used where the toolbox is put together, by the build and in the Studio
 * for its preview, so like assemble-toolbox.mjs it has no Node built-ins.
 */
import { CONTRIBUTIONS } from '../../site.contributions.js';
import { MOVED_PAGES } from '../../pages/toolbox/movedPages.js';
import { getField } from '../../studio/core/jsfields.js';

/** The kinds that have a page of their own and are switched on. What is over after a day is no news. */
export const kindsWithPage = (all = CONTRIBUTIONS) => all.filter((k) => k.on && k.at && !k.until);

/**
 * { page's slug: { one, title, to, on } }. `textOf(file)` gives a file's text, or
 * undefined. Someone's page that moved is found by the redirect it left.
 */
export function latestSent(textOf, kinds = kindsWithPage(), moved = MOVED_PAGES) {
  const out = {};
  for (const kind of kinds) {
    let items = [];
    try {
      items = getField(textOf(kind.file) || '', kind.list) || [];
    } catch {
      /* mid-edit in the Studio, and not valid for a moment */
    }
    for (const x of items) {
      if (!x?.page || !x.id || !x[kind.title]) continue;
      const slug = moved[x.page] || x.page;
      if (!out[slug] || (x.on || '') > (out[slug].on || '')) out[slug] = { one: kind.one, title: x[kind.title], to: `${kind.at}#${x.id}`, on: x.on || null };
    }
  }
  return out;
}
