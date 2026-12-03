// Randomised edits over every real toolbox page, made the way the editor
// makes them: ProseMirror transforms on a document built from the editor's
// own schema. For each edited page:
//
// 1. what was saved reads back as exactly what the editor showed
//    (no text lost or gained, no formatting invented by markdown syntax
//    the writer typed, like `*` or `#`)
// 2. every top-level block the edit didn't touch is written back
//    byte-for-byte (the diff stays as small as a hand edit)
// 3. saving the saved file again changes nothing
// 4. the site's build still compiles it
//
// Seeded, so a failure names a case that reproduces:
//   FUZZ_SEED=1234 FUZZ_CASES=40 node --test studio/test/gitbook-fuzz.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getSchema } from '@tiptap/core';
import { Node as PMNode, Fragment } from '@tiptap/pm/model';
import { Transform } from '@tiptap/pm/transform';
import { baseExtensions } from '../editor/schema.js';
import { parsePage } from '../core/gitbook/parse.js';
import { serializePage } from '../core/gitbook/serialize.js';
import { canon } from '../core/gitbook/canon.js';
import { compilePage, slugifyAssetName, pageSlugFromRelPath } from '../../scripts/lib/compile-docs.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DOCS = path.resolve(here, '../../../docs-content');
const SEED = Number(process.env.FUZZ_SEED || 20261203);
const CASES = Number(process.env.FUZZ_CASES || 12); // per page

async function walk(dir, base = dir) {
  const out = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full, base)));
    else if (e.name.endsWith('.md') && e.name !== 'SUMMARY.md') out.push(path.relative(base, full));
  }
  return out.sort();
}

const files = await walk(DOCS);
const pages = await Promise.all(files.map(async (rel) => ({ rel, raw: await fs.readFile(path.join(DOCS, rel), 'utf8') })));
const schema = getSchema(baseExtensions);
const assetMap = new Map((await fs.readdir(path.join(DOCS, '.gitbook/assets'))).map((n) => [n, slugifyAssetName(n)]));
const pageSlugs = new Set(files.map(pageSlugFromRelPath));

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// What a writer might type, including everything markdown would read as syntax.
const WORDS = [
  'plain words', 'ë and é', '“curly” ‘quotes’', '— dash', '2 * 3 = 6', '*not emphasis*', '_under_', '# not a heading', '1. not a list',
  '- not a bullet', '> not a quote', '`tick`', '<b>tag</b>', 'a & b', '&amp;', '[link](x)', '{% hint %}', '|pipe|', '\\backslash', '🙂',
  '100%', 'trailing space ', ' leading', '~~strike~~', '<!-- c -->', 'neoflix.care/toolbox', '!', '***',
];

// Links a writer might paste, including ones markdown needs care with.
const HREFS = ['https://neoflix.care', '../level-1-fundamentals/1.-preproduction/1.2-use-cases.md', 'https://example.org/a b', 'https://example.org/wiki/X_(Y)', '#anchor', 'mailto:team@example.org', 'https://example.org/?q=a&b=<c>'];
const MARKS = ['bold', 'italic', 'strike', 'code', 'link'];

function textblocks(doc) {
  const out = [];
  doc.descendants((node, pos) => {
    if (node.isTextblock && node.type.spec.code !== true && node.type.name !== 'codeBlock') out.push({ node, pos });
    return true;
  });
  return out;
}

/** One random edit. Returns the ids of top-level blocks it touched (null: all bets off). */
function mutate(tr, r, log) {
  const doc = tr.doc;
  const pick = (n) => Math.floor(r() * n);
  const top = doc.childCount;
  const topAt = (pos) => doc.child(doc.resolve(pos).index(0)).attrs.bid;
  const kind = ['type', 'type', 'type', 'mark', 'mark', 'unmark', 'break', 'delete', 'move', 'insert', 'split', 'enter', 'span'][pick(13)];
  const tbs = textblocks(doc);
  if (kind === 'span' && tbs.length > 1) {
    // select from inside one block to inside a later one, press Delete.
    // (Not through raw HTML: half a <ul><li>…</li></ul> is a fragment the
    // editor shows as raw-HTML chips, and no file format keeps it whole.)
    const i = pick(tbs.length - 1);
    const a = tbs[i];
    const b = tbs[i + 1 + pick(Math.min(2, tbs.length - i - 1))];
    const from = a.pos + 1 + pick(a.node.content.size + 1);
    const to = b.pos + 1 + pick(b.node.content.size + 1);
    let html = false;
    doc.nodesBetween(from, to, (n) => { html ||= n.type.name === 'htmlInline'; });
    if (html) return [];
    log.push(`delete across blocks ${from}-${to}`);
    tr.delete(from, to);
    return null;
  }
  if (['type', 'mark', 'unmark', 'break', 'split', 'enter'].includes(kind) && tbs.length) {
    const { node, pos } = tbs[pick(tbs.length)];
    const at = pos + 1 + pick(node.content.size + 1);
    if (kind === 'type') {
      const w = WORDS[pick(WORDS.length)];
      log.push(`type ${JSON.stringify(w)} into ${node.type.name}@${at}`);
      tr.insert(at, schema.text(w, tr.doc.resolve(at).marks())); // typing inherits the formatting at the caret
      return [topAt(at)];
    }
    if (kind === 'mark' || kind === 'unmark') {
      const end = Math.min(pos + 1 + node.content.size, at + 1 + pick(12));
      if (end <= at) return [];
      const name = MARKS[pick(MARKS.length)];
      const href = HREFS[pick(HREFS.length)];
      log.push(`${kind === 'mark' ? 'add' : 'remove'} ${name}${name === 'link' && kind === 'mark' ? ` ${href}` : ''} ${at}-${end} in ${node.type.name}`);
      if (kind === 'unmark') tr.removeMark(at, end, schema.marks[name]);
      else if (node.type.allowsMarkType(schema.marks[name])) tr.addMark(at, end, schema.marks[name].create(name === 'link' ? { href } : null));
      return [topAt(at)];
    }
    if (kind === 'break') {
      if (!node.type.contentMatch.matchType(schema.nodes.hardBreak) && !node.type.validContent(Fragment.from(schema.nodes.hardBreak.create()))) return [];
      log.push(`line break into ${node.type.name}@${at}`);
      tr.insert(at, schema.nodes.hardBreak.create());
      return [topAt(at)];
    }
    const $at = doc.resolve(at);
    if (kind === 'enter' && node.type.name === 'paragraph' && $at.depth >= 2 && ['listItem', 'taskItem'].includes($at.node(-1).type.name) && $at.index(-1) === 0) {
      // Enter inside a list item: a new item, the way the editor makes one
      const item = $at.node(-1);
      log.push(`enter in ${item.type.name} at ${at}`);
      tr.split(at, 2, [{ type: item.type, attrs: { ...item.attrs, bid: null, checked: false } }, { type: schema.nodes.paragraph, attrs: { ...node.attrs, bid: null } }]);
      return [topAt(at)];
    }
    if (node.type.name === 'paragraph' && doc.resolve(at).depth === 1) {
      log.push(`split paragraph at ${at}`);
      // as the editor does it: the new half has no source id (keepOnSplit: false)
      tr.split(at, 1, [{ type: schema.nodes.paragraph, attrs: { ...node.attrs, bid: null } }]);
      return [topAt(at)];
    }
    return [];
  }
  if (kind === 'delete' && top > 1) {
    const i = pick(top);
    let from = 0;
    for (let k = 0; k < i; k++) from += doc.child(k).nodeSize;
    log.push(`delete top block ${i} (${doc.child(i).type.name})`);
    tr.delete(from, from + doc.child(i).nodeSize);
    return null; // neighbours may legitimately re-join (two lists become one)
  }
  if (kind === 'move' && top > 2) {
    const i = pick(top);
    const node = doc.child(i);
    let from = 0;
    for (let k = 0; k < i; k++) from += doc.child(k).nodeSize;
    tr.delete(from, from + node.nodeSize);
    const j = pick(tr.doc.childCount + 1);
    let to = 0;
    for (let k = 0; k < j; k++) to += tr.doc.child(k).nodeSize;
    log.push(`move top block ${i} (${node.type.name}) to ${j}`);
    tr.insert(to, node);
    return null;
  }
  if (kind === 'insert') {
    const j = pick(top + 1);
    let to = 0;
    for (let k = 0; k < j; k++) to += doc.child(k).nodeSize;
    const w = WORDS[pick(WORDS.length)];
    log.push(`insert paragraph ${JSON.stringify(w)} at ${j}`);
    tr.insert(to, schema.nodes.paragraph.create(null, schema.text(w)));
    return null;
  }
  return [];
}

// What markdown cannot store, and so is allowed to differ after a save:
// spaces at the very start or end of a block, empty paragraphs, and two
// lists of the same kind side by side (markdown reads them as one list —
// GitBook's files behave the same). A bare URL read back as a link is the
// same thing the public site shows, so the pool doesn't type one.
// Bold or italic on a space is invisible, and markdown can't hold it at
// the edge of a run (`**word **` doesn't close), so the serializer moves
// edge spaces outside the mark: spaces compare without formatting marks.
const LISTS = new Set(['bulletList', 'orderedList', 'taskList']);
const INLINE = new Set(['text', 'hardBreak', 'image', 'htmlInline', 'liquidInline']);
// (Same for a link's underline on a space where a link had to be split.)
const FORMAT = new Set(['bold', 'italic', 'strike', 'underline', 'link']);
function spaces(kids) {
  const out = [];
  for (const k of kids) {
    const parts = k.type === 'text' && k.marks?.some((m) => FORMAT.has(m.type)) ? k.text.split(/(\s+)/).filter(Boolean) : null;
    for (const piece of parts || [k]) {
      const n = parts ? { ...k, text: piece } : piece;
      if (parts && /^\s+$/.test(piece)) {
        const marks = k.marks.filter((m) => !FORMAT.has(m.type));
        if (marks.length) n.marks = marks;
        else delete n.marks;
      }
      const prev = out[out.length - 1];
      if (prev && prev.type === 'text' && n.type === 'text' && JSON.stringify(prev.marks || null) === JSON.stringify(n.marks || null)) {
        out[out.length - 1] = { ...prev, text: prev.text + n.text };
      } else out.push(n);
    }
  }
  return out;
}
// A line break: spaces touching it are a line's edges, which markdown
// trims; at the very end of a paragraph it breaks before nothing and is
// dropped; in a heading (one line in markdown) it's a space.
function breaks(kids, parent) {
  if (parent === 'heading') kids = kids.map((k) => (k.type === 'hardBreak' ? { type: 'text', text: ' ' } : k));
  if (!kids.some((k) => k.type === 'hardBreak')) return kids;
  let out = kids.map((k) => ({ ...k }));
  out.forEach((k, i) => {
    if (k.type !== 'text') return;
    if (out[i + 1]?.type === 'hardBreak') k.text = k.text.replace(/\s+$/, '');
    if (out[i - 1]?.type === 'hardBreak') k.text = k.text.replace(/^\s+/, '');
  });
  out = out.filter((k) => k.type !== 'text' || k.text);
  while (out.length && out[out.length - 1].type === 'hardBreak') out.pop();
  return out;
}
// Cards are a table, so every card has as many cells as the widest one
// (the file pads a short card with empty cells, and its header grows).
function cardCells(node) {
  if (node.type === 'cards' && node.attrs) {
    const { columns, ...attrs } = node.attrs;
    node = { ...node, attrs };
  }
  if (node.type !== 'card' || !node.content) return node;
  const kids = [...node.content];
  const empty = (c) => JSON.stringify(c.content || []) === JSON.stringify([{ type: 'paragraph' }]) || !c.content;
  while (kids.length > 1 && empty(kids[kids.length - 1])) kids.pop();
  return { ...node, content: kids };
}
function normal(node) {
  if (!node.content) return cardCells(node);
  node = cardCells(node);
  let kids = spaces(breaks(node.content.map(normal), node.type));
  if (kids.length && kids.some((k) => INLINE.has(k.type))) {
    kids = kids.map((k) => ({ ...k }));
    if (kids[0].type === 'text') kids[0].text = kids[0].text.replace(/^\s+/, '');
    const last = kids[kids.length - 1];
    if (last.type === 'text') last.text = last.text.replace(/\s+$/, '');
    kids = kids.filter((k) => k.type !== 'text' || k.text);
  }
  // a GFM table always has a header row
  if (node.type === 'tableHeader') node = { ...node, type: 'tableCell' };
  const out = [];
  for (const k of kids) {
    // (an item that's nothing but an empty line keeps it: that's an empty item)
    if (k.type === 'paragraph' && !k.content && (!['listItem', 'taskItem'].includes(node.type) || kids.some((x) => x.type !== 'paragraph' || x.content))) continue;
    const prev = out[out.length - 1];
    if (prev && LISTS.has(k.type) && prev.type === k.type && JSON.stringify(prev.attrs || null) === JSON.stringify(k.attrs || null)) {
      out[out.length - 1] = { ...prev, content: [...(prev.content || []), ...(k.content || [])] };
    } else out.push(k);
  }
  const res = { ...node };
  if (out.length) res.content = out;
  else delete res.content;
  return res;
}
const seen = (json) => normal(canon(json));

/** Where two documents first differ, for the failure message. */
function firstDiff(a, b, at = 'doc') {
  if (JSON.stringify(a) === JSON.stringify(b)) return null;
  if (a && b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b)) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const d = firstDiff(a[k], b[k], `${at}.${k}`);
      if (d) return d;
    }
  }
  if (typeof a === 'string' && typeof b === 'string') {
    let i = 0;
    while (a[i] === b[i]) i++;
    const cut = (v) => JSON.stringify(v.slice(Math.max(0, i - 40), i + 40));
    return `${at}: editor showed …${cut(a)}…, file reads back …${cut(b)}…`;
  }
  const show = (v) => JSON.stringify(v)?.slice(0, 160);
  return `${at}: editor showed ${show(a)}, file reads back ${show(b)}`;
}

const current = (p, doc) => ({ doc, title: p.title, titleAnchor: p.titleAnchor, frontmatter: p.frontmatter?.data });

test(`fuzz: ${CASES} random edits per page over every toolbox page (seed ${SEED})`, async () => {
  const r = rng(SEED);
  const failures = [];
  let n = 0;
  for (const { rel, raw } of pages) {
    const page = parsePage(raw);
    const start = PMNode.fromJSON(schema, page.doc);
    for (let c = 0; c < CASES; c++) {
      n++;
      const log = [];
      const tr = new Transform(start);
      let touched = new Set();
      const steps = 1 + Math.floor(r() * 3);
      for (let s = 0; s < steps; s++) {
        const t = mutate(tr, r, log);
        if (t === null) touched = null;
        else if (touched) for (const i of t) touched.add(i);
      }
      if (!tr.docChanged) continue;
      const edited = tr.doc.toJSON();
      const where = `${rel} case ${c}: ${log.join('; ')}`;
      try {
        const out = serializePage(page, current(page, edited));
        const back = parsePage(out);
        // 1. reads back as what the editor showed
        const want = seen(edited);
        const got = seen(PMNode.fromJSON(schema, back.doc).toJSON());
        const d = firstDiff(want, got);
        if (d) assert.fail(`saved file reads back differently — ${d}`);
        // 2. untouched blocks byte-for-byte
        if (touched) {
          const orig = page.doc.content;
          for (let i = 0; i < orig.length; i++) {
            if (touched.has(orig[i].attrs?.bid)) continue;
            const src = page.sources[orig[i].attrs?.bid]?.src;
            if (src && src.trim() && !out.includes(src)) assert.fail(`untouched block ${i} was rewritten: ${JSON.stringify(src.slice(0, 80))}`);
          }
        }
        // 3. stable
        assert.equal(serializePage(back, current(back, back.doc)), out, 'saving the saved file changed it');
        // 4. the build compiles it
        compilePage(out, rel, { assetMap, pageSlugs });
      } catch (e) {
        if (process.env.FUZZ_DUMP) {
          const f = path.join(process.env.FUZZ_DUMP, `${rel.replace(/\//g, '__')}.case${c}.md`);
          await fs.mkdir(process.env.FUZZ_DUMP, { recursive: true });
          await fs.writeFile(f, `<!-- ${where} -->\n${serializePage(page, current(page, edited))}`);
        }
        failures.push(`${where}\n    → ${e.message.split('\n')[0]}`);
      }
    }
  }
  if (failures.length) assert.fail(`${failures.length} of ${n} edits failed:\n  ${failures.slice(0, Number(process.env.FUZZ_SHOW || 25)).join('\n  ')}`);
});
