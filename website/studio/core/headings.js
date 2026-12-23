/**
 * headings.js — the headings of a page as a link can go to them, and what
 * happens to those links when a heading gets other words.
 *
 * A heading's address is made of its words (slugifyHeading), so renaming it
 * would leave every link to it at the top of the page. Before a save the
 * Studio compares each edited page with the text it was edited from, sees
 * which heading became which, and lets the links follow, on every page
 * (state/workspace.js). Pure: the change summary and the tests run it too.
 */
import { compilePage } from '../../scripts/lib/compile-docs.mjs';
import { pathOf } from '../../pages/toolbox/address.js';
import { dirOf, mapLinks, plain, resolve, slugOf } from './addresses.js';

const textOf = (node) => (node.type === 'html' ? '' : node.value ?? (node.children || []).map(textOf).join(''));

/** [{ id, text }] in the order of the page; of two with the same words a link finds the first. */
export function headingsOf(raw, rel) {
  const found = new Map();
  const walk = (node) => {
    if (node.type === 'heading' && node.id && !found.has(node.id)) found.set(node.id, textOf(node).replace(/\s+/g, ' ').trim());
    (node.children || []).forEach(walk);
  };
  walk(compilePage(String(raw ?? ''), rel, { assetMap: new Map(), pageSlugs: new Set(), usedAssets: new Set(), assetUrl: (name) => name }).ast);
  return [...found].map(([id, text]) => ({ id, text }));
}

/** What stands after the # of a link. */
export function hashOf(href) {
  const h = String(href || '').replace(/>$/, '').split('#')[1] || '';
  try {
    return decodeURIComponent(h);
  } catch {
    return h; // a stray %
  }
}

/** How many of their words two ids share, 0 to 1. */
function alike(a, b) {
  const [x, y] = [a, b].map((id) => new Set(id.split('-').filter(Boolean)));
  return (2 * [...x].filter((w) => y.has(w)).length) / (x.size + y.size || 1);
}

/**
 * Which heading became which: Map(old id → { id, was, now }). Two that both
 * versions have are landmarks. Between the same landmarks, as many gone as
 * new means they were renamed in their order; otherwise only those that share
 * at least half their words are taken for the same. A heading that is simply
 * gone isn't in it: there is nothing to send its links to.
 */
export function renamedHeadings(before, after, rel) {
  const [was, now] = [headingsOf(before, rel), headingsOf(after, rel)];
  const [had, has] = [new Set(was.map((h) => h.id)), new Set(now.map((h) => h.id))];
  const between = (list, kept) => {
    const gaps = new Map();
    let mark = '';
    for (const h of list) {
      if (kept.has(h.id)) mark = h.id;
      else gaps.set(mark, [...(gaps.get(mark) || []), h]);
    }
    return gaps;
  };
  const out = new Map();
  const same = (a, b) => out.set(a.id, { id: b.id, was: a.text, now: b.text });
  const fresh = between(now, had);
  for (const [mark, gone] of between(was, has)) {
    const come = fresh.get(mark) || [];
    if (gone.length === come.length) gone.forEach((h, i) => same(h, come[i]));
    else {
      const pairs = gone.flatMap((a) => come.map((b) => ({ a, b, score: alike(a.id, b.id) }))).filter((p) => p.score >= 0.5);
      const taken = new Set();
      for (const { a, b } of pairs.sort((p, q) => q.score - p.score)) {
        if (out.has(a.id) || taken.has(b)) continue;
        taken.add(b);
        same(a, b);
      }
    }
  }
  return out;
}

/** A link on the page `rel`, going to the new words when its heading was renamed. `renames`: Map(page → renamedHeadings). */
export function followHeading(href, rel, renames) {
  const at = String(href).indexOf('#');
  if (at < 0) return href;
  const path = href.slice(0, at);
  let to = null;
  if (!path) to = rel;
  else if (path.startsWith('/')) to = [...renames.keys()].find((r) => pathOf(slugOf(r)) === path.replace(/\/$/, ''));
  else if (!/^[a-z][a-z0-9+.-]*:/i.test(path)) {
    const known = resolve(dirOf(rel), path);
    if (known !== null) to = [plain(known), `${plain(known)}/README.md`, `${plain(known)}.md`].find((r) => renames.has(r));
  }
  const next = renames.get(to)?.get(hashOf(href));
  return next ? `${path}#${next.id}` : href;
}

/** A page's text with its links to renamed headings following → { text, links } (how many). */
export function relinkHeadings(text, rel, renames) {
  let links = 0;
  const out = mapLinks(text, (href) => {
    const next = followHeading(href, rel, renames);
    if (next !== href) links++;
    return next;
  });
  return { text: out, links };
}
