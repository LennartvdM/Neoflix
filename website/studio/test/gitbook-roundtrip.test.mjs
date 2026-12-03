// Round-trip tests over every real toolbox page.
//
//   node --test studio/test/
//
// 1. parse → serialize, nothing edited  ⇒ byte-identical file
// 2. the parsed document is valid against the editor's own schema
// 3. parse → serialize with NO source reuse (every block written fresh)
//    ⇒ the site's build compiles it to the same page as the original
// 4. fresh serialisation is stable: doing it twice changes nothing
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getSchema } from '@tiptap/core';
import { Node as PMNode } from '@tiptap/pm/model';
import { baseExtensions } from '../editor/schema.js';
import { parsePage } from '../core/gitbook/parse.js';
import { serializePage } from '../core/gitbook/serialize.js';
import { canon } from '../core/gitbook/canon.js';
import { compilePage, slugifyAssetName, pageSlugFromRelPath } from '../../scripts/lib/compile-docs.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DOCS = path.resolve(here, '../../../docs-content');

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
const pages = await Promise.all(files.map(async (f) => ({ rel: f, raw: await fs.readFile(path.join(DOCS, f), 'utf8') })));
const schema = getSchema(baseExtensions);
const assetMap = new Map((await fs.readdir(path.join(DOCS, '.gitbook/assets'))).map((n) => [n, slugifyAssetName(n)]));
const pageSlugs = new Set(files.map(pageSlugFromRelPath));

const current = (p) => ({ doc: p.doc, title: p.title, titleAnchor: p.titleAnchor, frontmatter: p.frontmatter?.data });
const fresh = (p) => serializePage({ ...p, sources: {} }, current(p));

test('there are pages to test', () => {
  assert.ok(pages.length >= 70, `found ${pages.length}`);
});

test('untouched pages serialise byte-for-byte', () => {
  for (const { rel, raw } of pages) {
    const p = parsePage(raw);
    assert.equal(serializePage(p, current(p)), raw, rel);
  }
});

test('parsed documents are valid editor documents', () => {
  for (const { rel, raw } of pages) {
    const p = parsePage(raw);
    const node = PMNode.fromJSON(schema, p.doc);
    assert.doesNotThrow(() => node.check(), rel);
    assert.deepEqual(canon(node.toJSON()), canon(p.doc), `${rel}: editor normalises the document differently`);
  }
});

// Inline content compares as runs of text with the set of formatting on
// them: `**[x](u)**` and `[**x**](u)` render identically.
const INLINE = new Set(['text', 'strong', 'emphasis', 'delete', 'inlineCode', 'link', 'html', 'break', 'image']);
function runs(children, marks = []) {
  const out = [];
  const push = (r) => {
    const prev = out[out.length - 1];
    if (prev && r.text != null && prev.text != null && prev.marks === r.marks) prev.text += r.text;
    else out.push(r);
  };
  for (const c of children || []) {
    if (c.type === 'text') push({ text: c.value, marks: marks.join('|') });
    else if (c.type === 'inlineCode') push({ text: c.value, marks: [...marks, 'code'].sort().join('|') });
    else if (c.type === 'break') push({ br: true });
    else if (c.type === 'image') push({ img: c.src, alt: c.alt });
    else if (c.type === 'html') push({ html: c.value, marks: marks.join('|') });
    else {
      const m = c.type === 'link' ? `link:${c.href}` : c.type;
      for (const r of runs(c.children, [...new Set([...marks, m])].sort())) push(r);
    }
  }
  for (const r of out) if (r.text != null) r.text = r.text.replace(/\s+/g, ' ');
  if (out[0]?.text != null) out[0].text = out[0].text.replace(/^\s+/, '');
  const last = out[out.length - 1];
  if (last?.text != null) last.text = last.text.replace(/\s+$/, '');
  return out.filter((r) => r.text !== '');
}

function normalizeAst(node) {
  if (node && typeof node === 'object' && !Array.isArray(node) && Array.isArray(node.children) && node.children.length && node.children.every((c) => INLINE.has(c.type))) {
    const { children, position, ...rest } = node;
    return { ...normalizeAst(rest), inline: runs(children) };
  }
  if (Array.isArray(node)) {
    const out = [];
    for (const n of node.map(normalizeAst).filter(Boolean)) {
      const prev = out[out.length - 1];
      if (prev && prev.type === 'text' && n.type === 'text') prev.value += n.value;
      else out.push(n);
    }
    return out;
  }
  if (!node || typeof node !== 'object') return node;
  if (node.type === 'text' && node.value === '') return null;
  const out = {};
  for (const k of Object.keys(node).sort()) {
    if (k === 'position') continue;
    out[k] = normalizeAst(node[k]);
  }
  if (out.type === 'text') out.value = out.value.replace(/\s+/g, ' ');
  return out;
}

const compiled = (raw, rel) => normalizeAst(compilePage(raw, rel, { assetMap, pageSlugs }).ast);

test('freshly written markdown compiles to the same page', () => {
  const failures = [];
  for (const { rel, raw } of pages) {
    const p = parsePage(raw);
    const md = fresh(p);
    try {
      assert.deepEqual(compiled(md, rel), compiled(raw, rel));
    } catch (e) {
      failures.push(`${rel}\n${String(e.message).slice(0, 1500)}`);
    }
  }
  assert.equal(failures.length, 0, `${failures.length} pages differ:\n\n${failures.join('\n\n')}`);
});

test('fresh serialisation is stable', () => {
  for (const { rel, raw } of pages) {
    const once = fresh(parsePage(raw));
    const twice = fresh(parsePage(once));
    assert.equal(twice, once, rel);
  }
});
