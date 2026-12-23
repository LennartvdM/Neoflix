/**
 * addresses.js — a toolbox page's address when its file moves or goes.
 *
 * A page's address is its file path (CLAUDE.md, rule 14), and an address
 * that was ever public stays answered: on printed codes, in old mails, in
 * search results. Two tables keep them, pages/toolbox/movedPages.js and
 * legacySlugMap.js, and the build refuses to deploy when a row of either
 * points at a page that isn't there or sits on one that is. So whatever
 * moves or deletes a page has to leave both tables right:
 *
 *   planMove        what moves when a page gets another address: the file,
 *                   and every page filed under it
 *   relink          a page's text with its links and pictures still
 *                   pointing where they did, after files moved
 *   mapLinks        the links and pictures in a page's text, one by one
 *                   (headings.js uses it when a heading gets other words)
 *   recordMoves     the tables after a move
 *   settle          the tables after anything else (a deleted page, a
 *                   change she took back): run before every save
 *
 * Pure: no DOM, no Node APIs, no reading or writing. state/tree.js does
 * that; test/addresses.test.mjs moves real pages with it.
 */
import { pageSlugFromRelPath } from '../../scripts/lib/compile-docs.mjs';
import { folderInside, slugify } from './summary.js';
import { formatPath, getField, setFields } from './jsfields.js';

export const MOVED = 'website/pages/toolbox/movedPages.js';
export const LEGACY = 'website/pages/toolbox/legacySlugMap.js';
/** The two tables, as the gate and the change summary know them. */
export const ADDRESS_FILES = [MOVED, LEGACY];

export const slugOf = pageSlugFromRelPath;
const isPage = (rel) => /\.md$/i.test(rel) && !/^SUMMARY\.md$/i.test(rel);
const row = (table, key) => formatPath([{ type: 'key', key: table }, { type: 'key', key }]);
const under = (slug, top) => slug === top || slug.startsWith(`${top}/`);

/** A table's rows, as the file has them. */
export const readMoved = (text) => getField(text, 'MOVED_PAGES') || {};
export const readLegacy = (text) => getField(text, 'legacySlugMap') || {};

/**
 * The old addresses a new page may not take: those that lead to where their
 * page went. One that a deleted page left leads to the page above it, or to
 * the front door (`settle`), and is free again: whoever makes "About us" anew
 * wants its old address, and so do the links to it. The save then drops the row.
 */
export const keptAddresses = (moved) => Object.keys(moved).filter((from) => moved[from] !== '' && !from.startsWith(`${moved[from]}/`));

/**
 * What moves when the page `node` (under `parent` in the tree, or null)
 * gets `word` as the last part of its address. The part before it is where
 * the page stands in the tree now. → { slug, from, files: Map(old → new) },
 * paths relative to docs-content/. `files` is empty when nothing changes.
 * An address that is taken gets a number after it, as a new page's does;
 * `needed` are those the site uses itself (toolbox/address.js).
 */
export function planMove({ node, parent, word, files, moved, legacy, needed = [] }) {
  const from = slugOf(node.path);
  const cut = from.lastIndexOf('/');
  const dir = parent ? folderInside(parent) : cut < 0 ? '' : from.slice(0, cut);
  const pages = files.filter(isPage);
  const own = new Set(pages.map(slugOf).filter((s) => under(s, from)));
  const others = pages.map(slugOf).filter((s) => !own.has(s)).map((s) => s.toLowerCase());
  // An address of its own from before may be its address again; anyone else's may not.
  const kept = [...keptAddresses(moved).filter((k) => !own.has(moved[k])), ...Object.keys(legacy), ...needed].map((s) => s.toLowerCase());
  const taken = (s) => [...others, ...kept].some((t) => under(t, s.toLowerCase())) || /^(summary|readme)$/i.test(s);

  const base = `${dir ? `${dir}/` : ''}${slugify(word)}`;
  let slug = base;
  for (let n = 2; slug !== from && taken(slug); n++) slug = `${base}-${n}`;

  const map = new Map();
  if (slug !== from) for (const f of files) {
    if (f === `${from}.md`) map.set(f, `${slug}.md`);
    else if (f.startsWith(`${from}/`)) map.set(f, slug + f.slice(from.length));
  }
  return { slug, from, files: map };
}

// --- links ------------------------------------------------------------------

export const dirOf = (p) => (p.includes('/') ? p.slice(0, p.lastIndexOf('/')).split('/') : []);
/** `target` seen from the folder `dir` → a path from the top; null when it climbs out. */
export function resolve(dir, target) {
  const out = [...dir];
  for (const part of target.split('/')) {
    if (part === '' || part === '.') continue;
    if (part !== '..') out.push(part);
    else if (!out.length) return null;
    else out.pop();
  }
  return out.join('/');
}
function relative(dir, path) {
  const to = path.split('/');
  let i = 0;
  while (i < dir.length && i < to.length - 1 && dir[i] === to[i]) i++;
  return [...dir.slice(i).map(() => '..'), ...to.slice(i)].join('/');
}
export const plain = (s) => {
  try {
    return decodeURIComponent(s.replace(/\\(.)/g, '$1'));
  } catch {
    return s;
  }
};

/** A page's text with `fix` applied to what each link and picture goes to. What it leaves alone keeps its own characters. */
export function mapLinks(text, fix) {
  return text
    .replace(/\[([^\]\n]*)\]\((<[^>\n]+>|[^)\s]+)/g, (all, label, t) => {
      const bare = t.startsWith('<') ? t.slice(1, -1) : t;
      const next = fix(bare);
      if (next === bare) return all;
      return `[${label === bare ? next : label}](${t.startsWith('<') ? `<${next}>` : next}`;
    })
    .replace(/\b(href|src|url)="([^"\n]+)"/g, (all, name, t, at, whole) => {
      // GitBook's own mark in a heading, <a href="#x" id="x"></a>: no link
      if (t.startsWith('#') && /^[^<>]*\sid="/.test(whole.slice(at + all.length, at + all.length + 300))) return all;
      return `${name}="${fix(t)}"`;
    });
}

/**
 * The text of the page at `was` (now at `now`), with every relative link
 * and picture written so that it still reaches the same thing. `files` is
 * planMove's map. Anything that needn't change keeps its own characters.
 */
export function relink(text, was, now, files) {
  const before = dirOf(was);
  const after = dirOf(now);
  const fix = (target) => {
    if (/^(broken-reference|[a-z][a-z0-9+.-]*:|\/|#|\?)/i.test(target) || !target) return target;
    const end = target.search(/[#?]/);
    const path = end < 0 ? target : target.slice(0, end);
    const at = resolve(before, path);
    if (at === null) return target;
    const known = plain(at);
    let to = files.get(known);
    if (!to && !/\.md$/i.test(known)) {
      // a link to a folder means its README, or the page of that name
      const page = files.get(`${known}/README.md`) || files.get(`${known}.md`);
      if (page) to = slugOf(page);
    }
    if (!to && was === now) return target;
    const next = relative(after, to || at) + (/\/$/.test(path) ? '/' : '');
    return resolve(after, path) === (to || at) ? target : next + (end < 0 ? '' : target.slice(end));
  };
  return mapLinks(text, fix)
    .replace(/^(---\n(?:[\s\S]*?\n)?cover:[ \t]*(?:>-?[ \t]*\n[ \t]+)?["']?)([^"'\n]+)/, (all, head, t) => head + fix(t));
}

// --- the tables -------------------------------------------------------------

/** Write rows ({ key: slug, or undefined to drop it }) into a table, touching nothing else. */
const write = (text, table, rows) => {
  const edits = Object.fromEntries(Object.entries(rows).map(([k, v]) => [row(table, k), v]));
  return Object.keys(edits).length ? setFields(text, edits) : text;
};

/**
 * The tables after files moved: every row that led to an old address leads
 * to the new one, an address that is a page again isn't redirected, and the
 * old addresses the public knows (`isLive(rel)`) get a row of their own.
 */
export function recordMoves({ movedText, legacyText, files, isLive }) {
  const slugs = new Map([...files].filter(([f]) => isPage(f)).map(([a, b]) => [slugOf(a), slugOf(b)]));
  const pages = new Set(slugs.values());
  const moved = readMoved(movedText);
  const rows = {};
  for (const [key, to] of Object.entries(moved)) {
    if (pages.has(key)) rows[key] = undefined;
    else if (slugs.has(to)) rows[key] = slugs.get(to);
  }
  for (const [a, b] of files) if (isPage(a) && isLive(a) && !pages.has(slugOf(a))) rows[slugOf(a)] = slugOf(b);
  const old = Object.entries(readLegacy(legacyText)).filter(([, to]) => slugs.has(to));
  return { movedText: write(movedText, 'MOVED_PAGES', rows), legacyText: write(legacyText, 'legacySlugMap', Object.fromEntries(old.map(([k, to]) => [k, slugs.get(to)]))) };
}

/**
 * The tables made right for the pages there are (`pages`, relative paths):
 * a row whose page is gone leads to the page above it, a row on an address
 * where a page lives is dropped, and a public page that is going (`gone`)
 * leaves its address to the page above it.
 */
export function settle({ movedText, legacyText, pages, gone = [] }) {
  const there = new Set(pages.filter(isPage).map(slugOf));
  const moved = readMoved(movedText);
  const above = (slug) => {
    let s = slug;
    for (let hops = 0; hops < 20; hops++) {
      if (there.has(s) || s === '') return s;
      s = moved[s] ?? (s.includes('/') ? s.slice(0, s.lastIndexOf('/')) : '');
    }
    return '';
  };
  const rows = {};
  for (const [key, to] of Object.entries(moved)) {
    if (there.has(key)) rows[key] = undefined;
    else if (above(to) !== to) rows[key] = above(to);
  }
  for (const rel of gone) {
    const slug = slugOf(rel);
    if (isPage(rel) && slug && !there.has(slug) && !(slug in moved)) rows[slug] = above(slug);
  }
  const old = Object.entries(readLegacy(legacyText)).filter(([, to]) => above(to) !== to);
  return { movedText: write(movedText, 'MOVED_PAGES', rows), legacyText: write(legacyText, 'legacySlugMap', Object.fromEntries(old.map(([k, to]) => [k, above(to)]))) };
}
