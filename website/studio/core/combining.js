/**
 * combining.js — which files a change request and live both changed, and
 * what there is to choose in each. The rules for text are in combine.js;
 * this knows the Studio's files: pages that moved, content modules in
 * which only words may change, tables nobody needs to be asked about.
 */
import { MOVED, LEGACY, readMoved, slugOf } from './addresses.js';
import { clashesIn, combineText, finish, plan } from './combine.js';
import { WHOSE_FILE, mergeWhose } from './whose.js';
import { namesIn, onlyWords, withWordsOf } from './onlyWords.js';

const DOCS = 'docs-content/';
const CONTENTS = 'docs-content/SUMMARY.md';
const BINARY = /\.(png|jpe?g|gif|webp|avif|ico|mp4|m4v|webm|mov|mp3|m4a|wav|ogg|pdf|docx?|xlsx?|pptx?|od[tsp]|zip|rtf)$/i;

const linksIn = (s) => [...s.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);

/** Two lists that both grew in the same place: no question, unless they name the same page. */
function settled(path, clash) {
  if (path === MOVED || path === LEGACY) return clash.both && !clash.base ? 'both' : 'live';
  if (path !== CONTENTS || clash.base) return null;
  const mine = linksIn(clash.mine);
  return linksIn(clash.live).some((x) => mine.includes(x)) ? null : 'both';
}

/** One file both changed → { path, pieces } or { path, whole: { mine, live } } (null: not there), or { path, text } when there is nothing to choose. */
export function combineFile({ path, base, mine, live, binary }) {
  if (path === WHOSE_FILE && mine != null && live != null) return { path, text: mergeWhose(base, mine, live) };
  if (binary || base == null || mine == null || live == null) return { path, whole: { mine, live }, binary: !!binary };
  const code = !!namesIn(path);
  const whole = { path, whole: { mine, live } };
  if (code) {
    // Only the words are put together, in live's code.
    const [was, changed] = [withWordsOf(path, live, base), withWordsOf(path, live, mine)];
    if (was === null || changed === null) return whole;
    // She changed something, and it has no place in live's file: that is hers to know, not ours to drop.
    if (was === changed && base !== mine) return whole;
    [base, mine] = [was, changed];
  }
  let pieces = combineText(base, mine, live).map((p) => {
    const pick = typeof p === 'string' ? null : settled(path, p);
    return pick ? p[pick] : p;
  });
  // What a choice makes of a content module has to be that module still.
  if (code) {
    const fits = (pick) => onlyWords(path, live, finish(pieces, clashesIn(pieces).map(() => pick)));
    if (!fits('mine') || !fits('live')) return whole;
    pieces = pieces.map((p) => (typeof p === 'string' || !p.both || fits('both') ? p : { ...p, both: undefined }));
  }
  return clashesIn(pieces).length ? { path, pieces } : { path, text: finish(pieces, []) };
}

/** A page's file under its new name, when the side that moved it left a redirect. */
function movedTo(path, table, files) {
  if (!path.startsWith(DOCS) || !path.endsWith('.md')) return null;
  const slug = table[slugOf(path.slice(DOCS.length))];
  if (slug === undefined) return null;
  return [...files.keys()].find((p) => p.startsWith(DOCS) && p.endsWith('.md') && slugOf(p.slice(DOCS.length)) === slug) || null;
}

/**
 * trees: { base, mine, live } as Maps of path → sha; read(side, path) → text.
 * → { take, files }: what goes in unasked, and the files both changed.
 */
export async function combining(trees, read) {
  const { take, look } = plan(trees.base, trees.mine, trees.live);
  const table = async (side) => (trees[side].has(MOVED) ? readMoved((await read(side, MOVED)) || '') : {});
  const files = [];
  for (const path of look) {
    const at = { base: path, mine: path, live: path };
    const gone = !trees.mine.has(path) ? 'mine' : !trees.live.has(path) ? 'live' : null;
    let to = null;
    if (gone && trees.base.has(path)) to = movedTo(path, await table(gone), trees[gone]);
    if (to && !trees.base.has(to) && !trees[gone === 'mine' ? 'live' : 'mine'].has(to)) {
      // One of the two moved the page, the other went on writing in it.
      at[gone] = to;
      if (gone === 'mine') {
        take.splice(take.findIndex((t) => t.path === to), 1);
        take.push({ path, delete: true });
      }
    } else to = null;
    const binary = BINARY.test(path);
    const text = async (side) => (!trees[side].has(at[side]) ? null : binary ? trees[side].get(at[side]) : await read(side, at[side]));
    files.push(combineFile({ path: to || path, base: await text('base'), mine: await text('mine'), live: await text('live'), binary }));
  }
  return { take, files };
}

/** The changes to commit on live's files, with `chosen[path]` the choices for that file. */
export function changesFor({ take, files }, chosen = {}) {
  const out = [...take];
  for (const f of files) {
    if (f.whole) {
      if (chosen[f.path]?.[0] !== 'mine') continue; // live's is there already
      const { mine } = f.whole;
      out.push(mine == null ? { path: f.path, delete: true } : f.binary ? { path: f.path, sha: mine } : { path: f.path, content: mine });
    } else out.push({ path: f.path, content: f.text ?? finish(f.pieces, chosen[f.path] || []) });
  }
  return out;
}
