/**
 * combine.js — a change request and the live site that changed the same
 * file, put together. Pure.
 *
 * GitHub does this by itself until both changed the same lines. Then it is
 * a question for a person, and this works out which: everything that only
 * one side changed is simply taken, and what is left are the places both
 * changed, each with both versions.
 *
 *   plan(base, mine, live)      three lists of files → what to take, what to look at
 *   combineText(base, mine, live)
 *                               → pieces: text, or { mine, live, both } to choose from
 *   finish(pieces, choices)     → the text
 *
 * `mine` is the change request, `live` the site now, `base` the site as it
 * was when the two went their own way.
 */
import { diffArrays } from 'diff';

const linesOf = (s) => String(s).match(/[^\n]*\n|[^\n]+$/g) || [];
const wordsOf = (s) => String(s).match(/\s+|[^\s]+/g) || [];

/** What `other` made of `base`: [{ from, to, now: [...] }], in base's numbering. */
function edits(base, other) {
  const out = [];
  let at = 0;
  let open = null;
  for (const part of diffArrays(base, other)) {
    if (!part.added && !part.removed) {
      at += part.value.length;
      open = null;
      continue;
    }
    if (!open) out.push((open = { from: at, to: at, now: [] }));
    if (part.removed) at = open.to = at + part.value.length;
    else open.now.push(...part.value);
  }
  return out;
}

/** base[from, to) as one side has it. */
function side(base, list, from, to) {
  const out = [];
  let at = from;
  for (const e of list) {
    out.push(...base.slice(at, e.from), ...e.now);
    at = e.to;
  }
  return [...out, ...base.slice(at, to)];
}

const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

/** Pieces: strings, and { base, mine, live } where both changed the same place. */
function merge(base, mine, live, { byItem }) {
  const all = [...edits(base, mine).map((e) => ({ ...e, who: 'mine' })), ...edits(base, live).map((e) => ({ ...e, who: 'live' }))].sort((a, b) => a.from - b.from || a.to - b.to);
  const pieces = [];
  let at = 0;
  const settle = (b, m, l) => {
    if (same(m, l) || same(l, b)) pieces.push(m.join(''));
    else if (same(m, b)) pieces.push(l.join(''));
    else pieces.push({ base: b.join(''), mine: m.join(''), live: l.join('') });
  };
  for (let i = 0; i < all.length; ) {
    const group = [all[i]];
    const { from } = all[i];
    let { to } = all[i++];
    while (i < all.length && all[i].from <= to) {
      group.push(all[i]);
      to = Math.max(to, all[i++].to);
    }
    pieces.push(base.slice(at, from).join(''));
    at = to;
    const b = base.slice(from, to);
    const [m, l] = ['mine', 'live'].map((who) => side(base, group.filter((e) => e.who === who), from, to));
    // Neighbouring lines, each changed by one of the two, aren't a clash.
    if (byItem && b.length > 1 && m.length === b.length && l.length === b.length) b.forEach((x, k) => settle([x], [m[k]], [l[k]]));
    else settle(b, m, l);
  }
  pieces.push(base.slice(at).join(''));
  return pieces.filter((p) => p !== '');
}

/**
 * The text both made of `base`, as pieces. A clash gets `both` when the two
 * can stand together: different words of one line, or two things added in
 * the same place.
 */
export function combineText(base, mine, live) {
  return merge(linesOf(base), linesOf(mine), linesOf(live), { byItem: true }).map((p) => {
    if (typeof p === 'string') return p;
    if (!p.base) return { ...p, both: p.live.endsWith('\n') ? p.live + p.mine : `${p.live}\n${p.mine}` };
    if ([p.base, p.mine, p.live].some((x) => linesOf(x).length !== 1)) return p;
    const words = merge(wordsOf(p.base), wordsOf(p.mine), wordsOf(p.live), {});
    return words.every((w) => typeof w === 'string') ? { ...p, both: words.join('') } : p;
  });
}

export const clashesIn = (pieces) => pieces.filter((p) => typeof p !== 'string');

/** The text, with a choice ('mine' | 'live' | 'both') for each clash, in order. */
export function finish(pieces, choices) {
  let n = 0;
  return pieces.map((p) => (typeof p === 'string' ? p : (p[choices[n++]] ?? p.live))).join('');
}

/**
 * Three Maps of path → sha. `take`: what only the change request changed
 * ({ path, sha } or { path, delete }); `look`: files both changed.
 */
export function plan(base, mine, live) {
  const take = [];
  const look = [];
  for (const path of new Set([...base.keys(), ...mine.keys(), ...live.keys()])) {
    const [b, m, l] = [base, mine, live].map((x) => x.get(path) ?? null);
    if (m === b || m === l) continue;
    if (l !== b) look.push(path);
    else take.push(m ? { path, sha: m } : { path, delete: true });
  }
  return { take, look: look.sort() };
}
