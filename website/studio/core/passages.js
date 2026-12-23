/**
 * passages.js — which passages of a text became which of another, in order. A
 * passage is { key, kind, cell? }: its words, what it is, and where in a table
 * it stands. Used for a page's Word file that came back (corrections.js) and for
 * marking what a change request changed (readFirst.js).
 */
import { diffArrays } from 'diff';

/** The pairs of two lists that say the same, in order: [[i, j]]. */
export function same(a, b) {
  const out = [];
  let i = 0;
  let j = 0;
  for (const part of diffArrays(a, b)) {
    if (!part.added && !part.removed) for (let k = 0; k < part.count; k++) out.push([i + k, j + k]);
    if (!part.added) i += part.count;
    if (!part.removed) j += part.count;
  }
  return out;
}

const TOKEN = /[\p{L}\p{N}\p{M}]+|\s+|[^\p{L}\p{N}\p{M}\s]/gu;
export const tokens = (s) => s.match(TOKEN) || [];
export const likeness = (a, b) => {
  const bag = new Map();
  const [x, y] = [a, b].map((s) => tokens(s.toLowerCase()).filter((t) => /[\p{L}\p{N}]/u.test(t)));
  x.forEach((t) => bag.set(t, (bag.get(t) || 0) + 1));
  const shared = y.filter((t) => bag.get(t) > 0 && bag.set(t, bag.get(t) - 1)).length;
  return x.length + y.length ? (2 * shared) / (x.length + y.length) : 0;
};

/** Which of the passages that went became which of those that came: [[i, j]], in order, the likeliest together. */
export function pairs(gone, came) {
  const fits = (a, b) => (a.kind === 'picture') === (b.kind === 'picture') && (a.kind === 'title') === (b.kind === 'title') && a.pair === b.pair;
  if (gone.length === 1 && came.length === 1) return fits(gone[0], came[0]) ? [[0, 0]] : [];
  const best = Array.from({ length: gone.length + 1 }, () => new Array(came.length + 1).fill(0));
  const like = gone.map((g) => came.map((c) => (!fits(g, c) ? 0 : g.kind === 'title' ? 1 : likeness(g.key, c.key))));
  for (let i = gone.length - 1; i >= 0; i--) for (let j = came.length - 1; j >= 0; j--) best[i][j] = Math.max(best[i + 1][j], best[i][j + 1], like[i][j] >= 0.35 ? like[i][j] + best[i + 1][j + 1] : 0);
  const out = [];
  for (let i = 0, j = 0; i < gone.length && j < came.length; ) {
    if (like[i][j] >= 0.35 && best[i][j] === like[i][j] + best[i + 1][j + 1]) out.push([i++, j++]);
    else if (best[i][j] === best[i + 1][j]) i++;
    else j++;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Tables: a cell is compared with the cell in its place, never with its neighbours
// ---------------------------------------------------------------------------

/** The tables among the passages: [{ cols, rows: [Map(col → passages)] }], by their number. */
function tablesOf(list) {
  const out = [];
  for (const p of list) {
    if (!p.cell) continue;
    const { table, row, col } = p.cell;
    const t = (out[table] ||= { cols: 0, rows: [] });
    t.cols = Math.max(t.cols, col + 1);
    const r = (t.rows[row] ||= new Map());
    r.set(col, [...(r.get(col) || []), p]);
  }
  return Array.from(out, (t) => t && { ...t, rows: Array.from(t.rows, (r) => r || new Map()) });
}
const cellText = (row, col) => (row?.get(col) || []).map((p) => p.key).join('\n');
const rowText = (row, cols) => Array.from({ length: cols }, (_, c) => cellText(row, c)).join('\t');

/** Which of the lines `a` became which of `b`, in order: those that are equal, and between them the likeliest. */
function matched(a, b) {
  const out = [];
  let [i, j] = [0, 0];
  for (const [x, y] of [...same(a, b), [a.length, b.length]]) {
    const [gone, came] = [a.slice(i, x), b.slice(j, y)];
    if (gone.length === came.length) gone.forEach((_, k) => out.push([i + k, j + k]));
    else {
      // A line is known by its first cell; what is left, by what it is most like.
      const first = (list, side) => list.map((s, k) => s.split('\t')[0].trim() || `\uE011${side}${k}`);
      let [g, c] = [0, 0];
      for (const [p, q] of [...same(first(gone, 'a'), first(came, 'b')), [gone.length, came.length]]) {
        out.push(...pairs(...[gone.slice(g, p), came.slice(c, q)].map((list) => list.map((key) => ({ kind: 'text', key })))).map(([m, n]) => [i + g + m, j + c + n]));
        if (p < gone.length) out.push([i + p, j + q]);
        [g, c] = [p + 1, q + 1];
      }
    }
    if (x < a.length) out.push([x, y]);
    [i, j] = [x + 1, y + 1];
  }
  return out;
}

/** Give every passage the name to compare it by (`at`): its words, or in a table that both have, its cell. */
export function placeCells(ours, theirs) {
  for (const p of [...ours, ...theirs]) p.at = p.key;
  const [mine, now] = [tablesOf(ours), tablesOf(theirs)];
  const heads = (list) => list.map((t) => (t ? rowText(t.rows[0], t.cols) : ''));
  for (const [x, y] of mine.length === now.length ? mine.map((_, k) => [k, k]) : matched(heads(mine), heads(now))) {
    const [a, b] = [mine[x], now[y]];
    if (!a || !b || a.cols !== b.cols) continue;
    const cols = Array.from({ length: a.cols }, (_, c) => c);
    const other = a.rows.length === b.rows.length ? a.rows.reduce((n, r, k) => n + cols.filter((c) => cellText(r, c) !== cellText(b.rows[k], c)).length, 0) : Infinity;
    const rows = other * 2 <= a.rows.length * a.cols ? a.rows.map((_, k) => [k, k]) : matched(...[a, b].map((t) => t.rows.map((r) => rowText(r, t.cols))));
    const name = (list, cell, whole) =>
      list.forEach((p, k) => {
        p.pair = cell;
        p.at = `\uE011${cell}:${whole ? k : `|${p.key}`}`;
      });
    a.rows.forEach((r, k) => r.forEach((list, c) => name(list, `${x}:gone${k}:${c}`)));
    b.rows.forEach((r, k) => r.forEach((list, c) => name(list, `${x}:came${k}:${c}`)));
    for (const [k, l] of rows)
      for (const c of cols) {
        const [was, is] = [a.rows[k].get(c) || [], b.rows[l].get(c) || []];
        const whole = was.length === is.length && was.every((p, n) => (p.kind === 'picture') === (is[n].kind === 'picture'));
        for (const list of [was, is]) {
          name(list, `${x}:${k}:${c}`, whole);
          for (const p of list) p.stays = true; // the row does
        }
      }
  }
}
