/**
 * corrections.js — what a colleague changed in the Word file of a page
 * (toWord.js), back onto that page.
 *
 * The page is made into a Word file once more, in memory, and read back; that
 * is compared with the colleague's file. Whatever the trip through Word does
 * to a page it does to both, so what is left is what somebody changed. A file
 * the Studio made also holds a short number for every passage it had, which
 * tells a colleague's change from what the editor did to the page since.
 *
 * Nothing on the page is replaced by Word's version of it: a changed passage
 * gets the changed words only, so colours, links and pictures stay. What can't
 * be put back is listed for the editor to do (`byHand`), never dropped.
 *
 * No DOM. Loaded when someone asks for it.
 */
import { diffArrays } from 'diff';
import { numberFor } from '../../pages/toolbox/changedWords.js';
import { hastText, mergeText, parseFragment } from './gitbook/html.js';
import { parsePage } from './gitbook/parse.js';
import { serializePage } from './gitbook/serialize.js';
import { toWord } from './toWord.js';
import { STEP, STEP_END, readWord } from './wordFile.js';

const ROOM = 240; // letters in one property of a Word file; Word takes 255
const PICTURE = '\uE010';
const DOT = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='), (c) => c.charCodeAt(0));

const tidy = (s) => s.replace(/\s+/g, ' ').trim();
const loose = (s) => tidy(s.normalize('NFKC'));
/** The same, but 10⁶ isn't 106. */
const keyOf = (s) => tidy(s.replace(/[^\u00b2\u00b3\u00b9\u2070-\u209f]+/g, (part) => part.normalize('NFKC')));
const wordsIn = (html) => tidy(parseFragment(html || '').map(hastText).join(''));
const isItem = (n) => n.type === 'listItem' || n.type === 'taskItem';
const isList = (n) => /^(bullet|ordered|task)List$/.test(n.type);

// ---------------------------------------------------------------------------
// The passages of a Word file, and those of a page
// ---------------------------------------------------------------------------

const NOTE = new RegExp(`${STEP}[^${STEP_END}]*${STEP_END}`, 'g');
const flat = (inline) => (inline || []).map((n) => (n.type === 'text' ? n.text : n.type === 'hardBreak' ? ' ' : '')).join('');

const BEFORE = [/^[☐☒] ?/, /^(?:[☐☒•]|\d+\.) /]; // what stands before the words only in Word: a box to tick, in a table also a bullet
const noteless = (inline) => (inline || []).map((n) => (n.type === 'text' ? { ...n, text: n.text.replace(NOTE, '') } : n)).filter((n) => n.type !== 'text' || n.text);
/** What stands there, but for a bullet. */
const boxOf = (inline, inCell) => (BEFORE[inCell ? 1 : 0].exec(noteless(inline)[0]?.text || '')?.[0] || '').replace('•', '').trim();
/** The words of a passage without it. */
function bare(inline, inCell) {
  const out = noteless(inline);
  if (out[0]?.type === 'text') out[0] = { ...out[0], text: out[0].text.replace(BEFORE[inCell ? 1 : 0], '') };
  return out.filter((n) => n.type !== 'text' || n.text);
}

/** [{ key, text, kind, inline, depth, cell: { table, row, col }, … }] in reading order. */
function passagesOf(word) {
  const out = [];
  let tables = 0;
  const add = (p) => (p.key ??= keyOf(p.text)) && out.push(p);
  const walk = (nodes, at) => {
    for (const n of nodes || []) {
      if (n.type === 'paragraph' || n.type === 'heading') {
        const inline = bare(n.content, at.cell);
        add({ ...at, tick: boxOf(n.content, at.cell), kind: at.item && n === nodes[0] ? 'item' : n.type === 'heading' ? 'heading' : 'text', level: n.attrs?.level, inline, text: tidy(flat(inline)) });
      } else if (n.type === 'figure') {
        add({ ...at, kind: 'picture', key: PICTURE, text: '' });
        if (n.attrs.caption) add({ ...at, kind: 'caption', text: tidy(n.attrs.caption), inline: [{ type: 'text', text: tidy(n.attrs.caption) }] });
      } else if (isList(n)) n.content.forEach((li) => walk(li.content, { ...at, item: true, depth: at.depth + 1, ordered: n.type === 'orderedList' }));
      else if (n.type === 'table') {
        const table = tables++;
        n.content.forEach((r, row) => r.content.forEach((c, col) => walk(c.content, { ...at, cell: { table, row, col } })));
      }
      else if (n.type === 'hint') walk(n.content, { ...at, box: true });
      else if (n.type === 'blockquote') walk(n.content, { ...at, quote: true });
      else walk(n.content, at);
    }
  };
  add({ kind: 'title', text: word.title, inline: [{ type: 'text', text: word.title }], depth: 0 });
  walk(word.blocks, { depth: 0 });
  return out;
}

/** The same for the page itself, each with its `node`. */
function placesOf(page) {
  const out = [];
  const add = (kind, text, node = null) => out.push({ kind, key: kind === 'picture' ? PICTURE : keyOf(text), node });
  add('title', page.title || '');
  if (page.frontmatter?.data?.description) add('description', String(page.frontmatter.data.description));
  const walk = (nodes, inCell) => {
    for (const n of nodes || []) {
      if (n.type === 'paragraph' || n.type === 'heading' || n.type === 'detailsSummary') {
        add('words', flat(bare(n.content, inCell)), n);
        for (const x of n.content || []) if (x.type === 'image') add('picture', '', x);
      } else if (n.type === 'figure') {
        add('picture', '', n);
        if (wordsIn(n.attrs.caption)) add('caption', wordsIn(n.attrs.caption), n);
      } else {
        if (n.type === 'tab' || n.type === 'step') add('tab', n.attrs?.title || '', n);
        walk(n.content, inCell || n.type === 'tableRow' || n.type === 'card');
      }
    }
  };
  walk(page.doc.content, false);
  return out.filter((p) => p.key);
}

/** The pairs of two lists that say the same, in order: [[i, j]]. */
function same(a, b) {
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
function placeCells(ours, theirs) {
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

// ---------------------------------------------------------------------------
// Sending: what the file remembers
// ---------------------------------------------------------------------------

const pageOf = (raw) => {
  const p = parsePage(raw);
  return { p, forWord: { title: p.title || '', description: p.frontmatter?.data?.description, blocks: p.doc.content } };
};
const there = async (forWord, linkTo, pictureOf) => passagesOf(await readWord(await toWord(forWord, { linkTo, pictureOf }), '', { asIs: true }));

/** The Word file of a page (`rel`: its file), which remembers what it is a copy of. `options`: those of toWord(). */
export async function wordCopy(raw, rel, options) {
  const { forWord } = pageOf(raw);
  const got = new Map();
  const pictureOf = (src) => got.get(src) || got.set(src, options.pictureOf(src)).get(src);
  const numbers = [...new Set((await there(forWord, options.linkTo, pictureOf)).map((p) => numberFor(p.key)))];
  const parts = [''];
  for (const n of numbers) {
    if (parts.at(-1).length + n.length + 1 > ROOM) parts.push('');
    parts[parts.length - 1] += `${parts.at(-1) && '.'}${n}`;
  }
  return toWord(forWord, { ...options, pictureOf, marks: [{ name: 'studio-page', value: rel }, ...parts.map((value, i) => ({ name: `studio-passages-${i + 1}`, value }))] });
}

/** Read the file somebody sent back. (Without its name: that must not pass for a title.) */
export const readBack = (data) => readWord(data, '', { asIs: true });

// ---------------------------------------------------------------------------
// Comparing
// ---------------------------------------------------------------------------

const TOKEN = /[\p{L}\p{N}\p{M}]+|\s+|[^\p{L}\p{N}\p{M}\s]/gu;
const tokens = (s) => s.match(TOKEN) || [];
const likeness = (a, b) => {
  const bag = new Map();
  const [x, y] = [a, b].map((s) => tokens(s.toLowerCase()).filter((t) => /[\p{L}\p{N}]/u.test(t)));
  x.forEach((t) => bag.set(t, (bag.get(t) || 0) + 1));
  const shared = y.filter((t) => bag.get(t) > 0 && bag.set(t, bag.get(t) - 1)).length;
  return x.length + y.length ? (2 * shared) / (x.length + y.length) : 0;
};

/** Which of the passages that went became which of those that came: [[i, j]], in order, the likeliest together. */
function pairs(gone, came) {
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

/** The words that went and came, for showing: [{ kind: 'same'|'del'|'ins', value }]. Changes with only a space between them are one. */
function parts(was, now) {
  const out = [];
  let [gone, came, space] = ['', '', ''];
  const flush = () => {
    if (gone) out.push({ kind: 'del', value: gone });
    if (came) out.push({ kind: 'ins', value: came });
    if (space) out.push({ kind: 'same', value: space });
    [gone, came, space] = ['', '', ''];
  };
  for (const p of diffArrays(tokens(was), tokens(now))) {
    const value = p.value.join('');
    if (p.added || p.removed) {
      if (space && !(p.added ? gone : came)) flush();
      [gone, came, space] = [gone + space, came + space, ''];
      if (p.added) came += value;
      else gone += value;
    } else if (!value.trim() && (gone || came)) space = value;
    else {
      flush();
      out.push({ kind: 'same', value });
    }
  }
  flush();
  return out;
}
const address = (href) => {
  try {
    return decodeURI(href || '').replace(/\/$/, '');
  } catch {
    return href;
  }
};
/** Bold, italics and links, letter by letter. */
const dress = (p) => (p.inline || []).flatMap((n) => [...(n.text || '')].filter((c) => /\S/.test(c)).map(() => (n.marks || []).map((m) => m.type + address(m.attrs?.href)).sort().join())).join('|');
const tally = (list) => list.reduce((m, p) => m.set(p.at, (m.get(p.at) || 0) + 1), new Map());

/**
 * What the colleague's file (`theirs`, from readBack) changes on the page:
 *   changes: [{ id, kind: 'edit'|'add'|'remove', what, was, now, parts, under, byHand, both }]
 *            byHand: why the editor has to do this one; both: she changed the passage as well,
 *            or ('perhaps') may have: the file remembers which words it had, not where
 *   moved, looks: how many passages only moved, or only got another look
 *   strange: this can't be a copy of the page
 *   trail:   for correct()
 */
export async function compare(raw, theirs, { linkTo }) {
  const { p: page, forWord } = pageOf(raw);
  const ours = await there(forWord, linkTo, async () => ({ data: DOT, type: 'png', width: 1, height: 1 }));
  const now = passagesOf(theirs);
  const places = placesOf(page);
  const place = new Map(same(ours.map((x) => loose(x.key)), places.map((x) => loose(x.key)))); // passage → which place of the page
  const base = theirs.made?.passages.size ? theirs.made.passages : null;
  const was = (p) => !base || base.has(numberFor(p.key));
  // She changed nothing since: then all that differs is theirs.
  const untouched = !base || (ours.every(was) && new Set(ours.map((p) => numberFor(p.key))).size === base.size);

  placeCells(ours, now);
  const equal = same(ours.map((x) => x.at), now.map((x) => x.at));
  const strange = !theirs.made && equal.length < Math.max(2, 0.2 * Math.min(ours.length, now.length));
  if (strange) return { strange, changes: [], moved: 0, looks: 0, trail: [] };

  const [had, has] = [tally(ours), tally(now)];
  const changes = [];
  const trail = now.map(() => null); // where each of their passages is on the page: { place } or { id }
  let moved = 0;
  let looks = 0;
  let heading = '';
  const add = (c) => changes.push({ id: String(changes.length), under: heading, byHand: null, both: false, ...c });

  /** A box that was ticked, or a number typed in a cell: the words are the same, and it still says something else. */
  const ticked = (o, n) => {
    if (o.tick === n.tick || o.tick == null || n.tick == null) return;
    const [a, b] = [o, n].map((p) => `${p.tick} ${p.text}`.trim());
    add({ kind: 'edit', what: n.kind, was: a, now: b, parts: parts(a, b), byHand: 'tick' });
  };

  const gap = (i0, i1, j0, j1) => {
    const gone = [];
    for (let i = i0; i < i1; i++) if ((has.get(ours[i].at) || 0) < had.get(ours[i].at)) gone.push(i);
    const came = [];
    for (let j = j0; j < j1; j++) {
      const n = had.get(now[j].at) || 0;
      if (n && has.get(now[j].at) <= n) moved += now[j].kind === 'picture' ? 0 : 1;
      // On the page when it was sent, and not any more: she took it off herself.
      else if (n || untouched || !was(now[j]) || now[j].stays) came.push(j);
    }
    const together = new Map(pairs(gone.map((i) => ours[i]), came.map((j) => now[j])).map(([g, c]) => [came[c], gone[g]]));
    const taken = new Set(together.values());
    const removals = gone.filter((i) => !taken.has(i) && was(ours[i]));
    const remove = (i) => {
      const o = ours[i];
      const at = place.get(i);
      const kind = places[at]?.kind;
      add({ kind: 'remove', what: o.kind, was: o.text, now: '', place: at, byHand: at == null ? 'only-word' : ['title', 'description', 'tab'].includes(kind) || places[at].node?.type === 'detailsSummary' ? 'needed' : o.cell && !o.pair ? 'columns' : null, both: !untouched && !!o.stays && 'perhaps' });
    };
    for (const j of came) {
      const n = now[j];
      const i = together.get(j);
      while (removals.length && i != null && removals[0] < i) remove(removals.shift());
      if (i != null) {
        const at = place.get(i);
        const c = { kind: 'edit', what: n.kind, was: ours[i].text, now: n.text, parts: parts(ours[i].text, n.text), both: !was(ours[i]), inline: n.inline, place: at, byHand: at == null || n.kind === 'picture' ? 'only-word' : null };
        if (n.kind !== 'picture') add(c);
        trail[j] = at == null ? null : { place: at };
        ticked(ours[i], n);
      } else {
        add({ kind: 'add', what: n.kind, was: '', now: n.text, passage: n, at: j, byHand: n.kind === 'picture' || n.kind === 'caption' ? 'picture' : n.cell ? 'table' : null, both: !untouched && !!n.stays && was(n) && 'perhaps' });
        trail[j] = { id: changes.at(-1).id };
      }
      if (n.kind === 'heading') heading = n.text;
    }
    removals.forEach(remove);
  };

  let [i, j] = [0, 0];
  for (const [a, b] of [...equal, [ours.length, now.length]]) {
    if (a > i || b > j) gap(i, a, j, b);
    if (b < now.length) {
      const [o, n, at] = [ours[a], now[b], place.get(a)];
      if (at != null) trail[b] = { place: at };
      const other = o.key !== n.key; // the same cell, with something else in it
      // (On the page now and not when it was sent, while the file has what was sent: that is her own.)
      if (other && (untouched || was(o) || !was(n))) add({ kind: 'edit', what: n.kind, was: o.text, now: n.text, parts: parts(o.text, n.text), both: !was(o) || (!untouched && was(n) && 'perhaps'), inline: n.inline, place: at, byHand: at == null ? 'only-word' : null });
      ticked(o, n);
      if (now[b].kind === 'heading') heading = now[b].text;
      if (!other && dress(o) !== dress(n)) looks += 1;
    }
    [i, j] = [a + 1, b + 1];
  }
  return { strange, changes, moved, looks, trail: trail.map((t, n) => ({ ...t, passage: now[n] })) };
}

// ---------------------------------------------------------------------------
// Putting them on the page
// ---------------------------------------------------------------------------

/** The letters of a passage one by one, and between them what isn't a letter (a picture, a tag). */
const atoms = (inline) => (inline || []).flatMap((n) => (n.type === 'text' ? [...n.text].map((ch) => ({ ch, marks: n.marks || [] })) : n.type === 'hardBreak' ? [{ ch: '\n', node: n }] : [{ ch: '', node: n }]));
const markOf = (a, type) => a?.marks?.find((m) => m.type === type);

/** Tags that lost their other half go; nothing else does. */
function balanced(list) {
  const open = [];
  const lone = new Set();
  for (const a of list) {
    const m = a.node?.type === 'htmlInline' && /^<(\/?)([a-z]+)[^>]*?(\/?)>$/i.exec(a.node.attrs?.html || '');
    if (!m || m[3] || /^(br|img|hr|wbr|input)$/i.test(m[2])) continue;
    if (!m[1]) open.push({ a, tag: m[2] });
    else if (open.at(-1)?.tag === m[2]) open.pop();
    else lone.add(a);
  }
  open.forEach((o) => lone.add(o.a));
  return lone;
}

/** `old` with the words of `next`: letters that stayed keep all they had, new ones look as in Word. `was`: how Word had them. */
export function rewrite(old, next, toPage, was) {
  const before = atoms(old);
  const crooked = balanced(before);
  const after = atoms(next);
  const cut = (list) => {
    const out = [];
    let at = 0;
    for (const t of tokens(list.map((a) => a.ch).join(''))) {
      const from = at;
      for (let left = t.length; left > 0; at++) left -= list[at].ch.length;
      out.push({ t, from, to: at });
    }
    return out;
  };
  const [a, b] = [cut(before), cut(after)];
  // "10<sup>6</sup>" on the page is "10⁶" in Word: each word of the page as Word had it.
  const had = was == null ? [] : tokens(was);
  for (const [x, y] of same(a.map((x) => loose(x.t) || ' '), had.map((t) => loose(t) || ' '))) a[x].form = had[y];
  const equal = (...two) => {
    const [mine, theirs] = two[0].mine ? two : [two[1], two[0]];
    if (!mine.t.trim()) return !theirs.t.trim();
    return mine.form ? mine.form === theirs.t : loose(mine.t) === loose(theirs.t);
  };
  a.forEach((x) => (x.mine = true));
  const out = [];
  let at = 0; // in `before`
  let [i, j] = [0, 0];
  for (const part of diffArrays(a, b, { comparator: equal })) {
    if (part.added) {
      const right = before.slice(at).find((x) => x.ch && !x.node);
      const left = out.findLast((x) => x.ch && !x.node);
      for (const x of after.slice(b[j].from, b[j + part.count - 1].to)) {
        if (x.node) {
          out.push(x);
          continue;
        }
        const marks = x.marks.filter((m) => m.type !== 'link');
        const link = markOf(x, 'link');
        if (link) marks.push([left, right].map((s) => markOf(s, 'link')).find(Boolean) || { type: 'link', attrs: { href: toPage(link.attrs.href), title: null } });
        for (const type of ['gbColor', 'code']) if (markOf(left, type) && markOf(right, type)) marks.push(markOf(left, type));
        out.push({ ch: x.ch, marks });
      }
      j += part.count;
    } else {
      const end = a[i + part.count - 1].to;
      const start = a[i].from;
      out.push(...before.slice(at, start));
      out.push(...before.slice(start, end).filter((x) => !part.removed || (x.node && x.node.type !== 'hardBreak')));
      at = end;
      i += part.count;
      if (!part.removed) j += part.count;
    }
  }
  out.push(...before.slice(at));
  const lone = balanced(out);
  const tag = (x) => x?.node?.attrs?.html || '';
  // (and a <sup> that lost its words)
  const hollow = (x, k) => (/^<su[bp]>$/i.test(tag(x)) && /^<\/su[bp]>$/i.test(tag(out[k + 1]))) || (/^<\/su[bp]>$/i.test(tag(x)) && /^<su[bp]>$/i.test(tag(out[k - 1])));
  return inlineOf(out.filter((x, k) => !hollow(x, k) && (!lone.has(x) || crooked.has(x))));
}
const inlineOf = (list) => mergeText(list.map((x) => x.node || { type: 'text', text: x.ch, ...(x.marks.length && { marks: x.marks }) }));

const fresh = (inline, toPage) => inline.map((n) => (n.marks ? { ...n, marks: n.marks.map((m) => (m.type === 'link' ? { ...m, attrs: { ...m.attrs, href: toPage(m.attrs.href) } } : m)) } : n));

/** From the page down to a node: [doc, …, node]. */
function wayTo(node, target) {
  if (node === target) return [node];
  for (const c of node.content || []) {
    const way = wayTo(c, target);
    if (way) return [node, ...way];
  }
  return null;
}

const FLOW = new Set(['doc', 'tab', 'step', 'column', 'detailsContent']);

/** Put a passage from Word after `anchor` (null: at the top). `next`: the page's node that follows it. */
function insert(doc, p, anchor, next, toPage) {
  const words = fresh(p.inline, toPage);
  const own = p.kind === 'heading' ? { type: 'heading', attrs: { level: Math.min(4, p.level + 1) }, content: words } : { type: 'paragraph', content: words };
  const way = (anchor && wayTo(doc, anchor)) || [doc];
  const items = way.filter(isItem);
  const after = (box, child, node) => box.content.splice(box.content.indexOf(child) + 1, 0, node);
  const itemLike = (list) => (list.type === 'taskList' ? { type: 'taskItem', attrs: { checked: false }, content: [own] } : { type: 'listItem', content: [own] });
  let block = own;

  if (p.kind === 'item') {
    if (items.length >= p.depth) {
      const li = items[p.depth - 1];
      const list = way[way.indexOf(li) - 1];
      after(list, li, itemLike(list));
      return own;
    }
    const nextWay = next && wayTo(doc, next);
    const nextItem = nextWay?.filter(isItem)[p.depth - 1];
    if (nextItem && nextWay.filter(isItem).length === p.depth) {
      const list = nextWay[nextWay.indexOf(nextItem) - 1];
      list.content.splice(list.content.indexOf(nextItem), 0, itemLike(list));
      return own;
    }
    block = p.ordered ? { type: 'orderedList', attrs: { start: 1, tight: true } } : { type: 'bulletList', attrs: { tight: true } };
    block.content = [itemLike(block)];
    if (items.length) {
      const li = items.at(-1);
      after(li, way[way.indexOf(li) + 1], block);
      return own;
    }
  } else if (items.length && p.kind !== 'heading') {
    const li = p.depth ? items[Math.min(p.depth, items.length) - 1] : items[0];
    const list = way[way.indexOf(li) - 1];
    if (p.depth || list.content.at(-1) !== li) {
      if (p.depth) after(li, way[way.indexOf(li) + 1], own);
      else li.content.push(own);
      list.attrs = { ...list.attrs, tight: false }; // two paragraphs in one item need the room, or they run together
      return own;
    }
  }
  if (p.quote && !way.some((n) => n.type === 'blockquote')) block = { type: 'blockquote', content: [block] };
  if (p.box && !way.some((n) => n.type === 'hint')) block = { type: 'hint', attrs: { style: 'info' }, content: [block] };
  if (anchor?.type === 'tab' || anchor?.type === 'step') anchor.content.unshift(block);
  else if (anchor?.type === 'detailsSummary') way.at(-2).content.find((n) => n.type === 'detailsContent').content.unshift(block);
  else {
    let k = way.length - 2;
    while (k > 0 && !(FLOW.has(way[k].type) || (p.box && way[k].type === 'hint') || (p.quote && way[k].type === 'blockquote'))) k--;
    if (k < 0) doc.content.unshift(block);
    else after(way[k], way[k + 1], block);
  }
  return own;
}

const EMPTY = () => ({ type: 'paragraph' });
const isBlank = (n) => n.type === 'paragraph' && !n.content?.length;

/** Take a passage off the page, and what only existed for it: its bullet, its box, its row. */
function removeFrom(doc, node) {
  const way = wayTo(doc, node);
  if (!way) return;
  if (node.type !== 'figure' && node.type !== 'image') {
    const stays = (node.content || []).filter((n) => n.type === 'image');
    if (stays.length) {
      node.content = stays;
      return;
    }
  }
  for (let k = way.length - 1; k > 0; k--) {
    const [box, child] = [way[k - 1], way[k]];
    const at = box.content.indexOf(child);
    // A step that goes while steps under it stay: they move up into its place.
    if (isItem(box) && !at && child.type === 'paragraph' && box.content.length > 1) {
      const [, ...rest] = box.content;
      if (rest.every((n) => n.type === way[k - 2].type)) {
        way[k - 2].content.splice(way[k - 2].content.indexOf(box), 1, ...rest.flatMap((n) => n.content));
        return;
      }
      if (rest[0].type !== 'paragraph') {
        child.content = [];
        return;
      }
    }
    box.content.splice(at, 1);
    if (box.content.length) return;
    if (['doc', 'tab', 'step', 'column', 'detailsContent', 'cardCell'].includes(box.type)) {
      box.content = [EMPTY()];
      return;
    }
    if (box.type === 'tableCell' || box.type === 'tableHeader') {
      box.content = [EMPTY()];
      const row = way[k - 2];
      if (box.type === 'tableHeader' || !row.content.every((c) => c.content.every(isBlank))) return;
      way[k - 3].content.splice(way[k - 3].content.indexOf(row), 1); // and the whole row, now that nothing is in it
      return;
    }
    if (box.type === 'paragraph') continue;
  }
}

/** The page with the changes whose id is in `ids`. `raw` must be the text compare() saw. toPage(href): how this page writes that link. */
export function correct(raw, { changes, trail }, ids, toPage = (href) => href) {
  const page = parsePage(raw);
  const places = placesOf(page);
  const next = { title: page.title, titleAnchor: page.titleAnchor, frontmatter: { ...(page.frontmatter?.data || {}) }, doc: structuredClone(page.doc) };
  // The same places in the copy.
  const twins = placesOf({ ...page, doc: next.doc }).map((p) => p.node);
  if (twins.length !== places.length) throw new Error('The page couldn’t be read twice the same way.');
  const chosen = changes.filter((c) => ids.has(c.id) && !c.byHand);

  for (const c of chosen.filter((x) => x.kind === 'edit')) {
    const { kind } = places[c.place];
    const node = twins[c.place];
    if (kind === 'title') next.title = c.now;
    else if (kind === 'description') next.frontmatter.description = c.now;
    else if (kind === 'tab') node.attrs.title = c.now;
    else if (kind === 'caption') node.attrs.caption = c.now;
    else node.content = rewrite(node.content, c.inline, toPage, c.was);
  }
  const made = new Map();
  for (const c of chosen.filter((x) => x.kind === 'add')) {
    const nodeAt = (t) => (t.id != null ? made.get(t.id) : t.place != null ? twins[t.place] : undefined);
    let before = null;
    for (let k = c.at - 1; k >= 0 && !before; k--) before = nodeAt(trail[k]) || null;
    const after = trail.slice(c.at + 1).find((t) => t.place != null);
    made.set(c.id, insert(next.doc, c.passage, before, after && nodeAt(after), toPage));
  }
  for (const c of chosen.filter((x) => x.kind === 'remove')) {
    if (places[c.place].kind === 'caption') twins[c.place].attrs.caption = '';
    else removeFrom(next.doc, twins[c.place]);
  }
  if (!next.doc.content.length) next.doc.content.push(EMPTY());
  return serializePage(page, next);
}
