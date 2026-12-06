/**
 * The two things that let the toolbox be shown somewhere other than its
 * own page, tested over the real docs-content/:
 *
 *   - assembleToolbox (scripts/lib/assemble-toolbox.mjs) — the whole
 *     toolbox from a folder of markdown. The build uses it, and so does
 *     the Studio's preview tab, which calls it on every edit: so it has to
 *     recompile only what changed, and say what that was.
 *   - peekAst (pages/toolbox/peekAst.js) — the top of a page, for the
 *     thumbnail that appears when the mouse rests on it in a navigation.
 *     And pageOutline, the line under that thumbnail: the page's
 *     sections and its length.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleToolbox } from '../../scripts/lib/assemble-toolbox.mjs';
import { peekAst, pageOutline, PEEK_BLOCKS } from '../../pages/toolbox/peekAst.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../docs-content');

function readAll() {
  const files = new Map();
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (e.name !== '.gitbook') walk(abs);
      } else if (e.name.endsWith('.md')) files.set(path.relative(ROOT, abs).split(path.sep).join('/'), fs.readFileSync(abs, 'utf8'));
    }
  };
  walk(ROOT);
  return files;
}

const files = readAll();
const A_PAGE = 'in-action/record/preparation-and-consent/obtain-consent.md';

test('the whole toolbox assembles: every page, and the course', () => {
  const { manifest, pages, hasSummary } = assembleToolbox({ files });
  const md = [...files.keys()].filter((f) => f !== 'SUMMARY.md');
  assert.equal(hasSummary, true);
  assert.equal(Object.keys(pages).length, md.length);
  assert.equal(Object.keys(manifest.pages).length, md.length);
  assert.ok(manifest.sections.length > 0);
  assert.ok(files.has(A_PAGE), `${A_PAGE} is the page these tests edit`);
});

test('a second call compiles only what changed, and the rest keep their identity', () => {
  const cache = new Map();
  const first = assembleToolbox({ files, cache });
  const same = assembleToolbox({ files, cache });
  for (const [file, page] of Object.entries(first.pages)) assert.equal(same.pages[file], page, file);

  const edited = new Map(files);
  edited.set(A_PAGE, `${files.get(A_PAGE)}\n\nA sentence she just typed.\n`);
  const next = assembleToolbox({ files: edited, cache });
  const changed = Object.keys(next.pages).filter((file) => next.pages[file] !== first.pages[file]);
  assert.equal(changed.length, 1);
  assert.match(JSON.stringify(next.pages[changed[0]].ast), /A sentence she just typed\./);
});

test('a new page changes what links mean, so everything is compiled afresh', () => {
  const cache = new Map();
  const first = assembleToolbox({ files, cache });
  const more = new Map(files);
  more.set('growth/a-new-page.md', '# A new page\n\nHello.\n');
  const next = assembleToolbox({ files: more, cache });
  assert.equal(Object.keys(next.pages).length, Object.keys(first.pages).length + 1);
  assert.ok(next.manifest.pages['growth/a-new-page']);
  assert.ok(Object.keys(first.pages).every((file) => next.pages[file] !== first.pages[file]));
});

test('a draft is the same toolbox the build would make of the same text', () => {
  const cached = assembleToolbox({ files, cache: new Map() });
  const plain = assembleToolbox({ files });
  assert.deepEqual(JSON.parse(JSON.stringify(cached.manifest)), JSON.parse(JSON.stringify(plain.manifest)));
  assert.deepEqual(JSON.parse(JSON.stringify(cached.pages)), JSON.parse(JSON.stringify(plain.pages)));
});

// ---------------------------------------------------------------------------

const { pages } = assembleToolbox({ files });
const walk = (node, fn) => {
  if (!node || typeof node !== 'object') return;
  fn(node);
  (node.children || []).forEach((c) => walk(c, fn));
};

test('a peek is the top of the page, with no anchors of its own', () => {
  for (const page of Object.values(pages)) {
    const before = JSON.stringify(page.ast);
    const top = peekAst(page.ast);
    assert.ok(top.children.length <= PEEK_BLOCKS, page.slug);
    assert.equal(top.children.length, Math.min(PEEK_BLOCKS, page.ast.children.length), page.slug);
    walk(top, (n) => {
      if (n.type === 'heading') assert.equal(n.id, undefined, `${page.slug}: a heading kept its id`);
      if (n.type === 'worldmap') assert.equal(n.still, true, `${page.slug}: the world map would load`);
    });
    assert.equal(JSON.stringify(page.ast), before, `${page.slug}: the page itself was changed`);
    assert.equal(peekAst(page.ast), top, `${page.slug}: worked out twice`);
  }
});

test('a peek never loads the world map, wherever it sits in the page', () => {
  const ast = { type: 'root', children: [{ type: 'columns', children: [{ type: 'column', children: [{ type: 'worldmap', city: 'vienna' }] }] }, { type: 'heading', depth: 2, id: 'x', children: [] }] };
  const top = peekAst(ast);
  assert.equal(top.children[0].children[0].children[0].still, true);
  assert.equal(ast.children[0].children[0].children[0].still, undefined);
  assert.equal(top.children[1].id, undefined);
  assert.equal(ast.children[1].id, 'x');
  assert.equal(peekAst(null), null);
});

test('under a peek: the sections of the whole page, and its length', () => {
  for (const page of Object.values(pages)) {
    const before = JSON.stringify(page.ast);
    const { sections, words } = pageOutline(page.ast);
    assert.ok(Number.isInteger(words) && words >= 0, page.slug);
    for (const title of sections) {
      assert.ok(title && title === title.trim(), `${page.slug}: an empty or padded section`);
      assert.ok(!/[:：]$/.test(title), `${page.slug}: "${title}" kept its colon`);
    }
    assert.equal(pageOutline(page.ast), pageOutline(page.ast), `${page.slug}: worked out twice`);
    assert.equal(JSON.stringify(page.ast), before, `${page.slug}: the page itself was changed`);
  }
  // Only the highest rank the page uses, from anywhere in it — not just the part a peek draws.
  const text = (value) => ({ type: 'text', value });
  const ast = {
    type: 'root',
    children: [
      { type: 'paragraph', children: [text('One two '), { type: 'strong', children: [text('three')] }] },
      { type: 'heading', depth: 3, children: [text('Deeper')] },
      { type: 'heading', depth: 2, children: [text('Options:')] },
      ...Array.from({ length: PEEK_BLOCKS }, () => ({ type: 'paragraph', children: [text('four')] })),
      { type: 'heading', depth: 2, children: [text('Last '), { type: 'emphasis', children: [text('one')] }] },
    ],
  };
  assert.deepEqual(pageOutline(ast).sections, ['Options', 'Last one']);
  assert.equal(pageOutline(ast).words, 3 + 1 + 1 + PEEK_BLOCKS + 2);
  assert.deepEqual(pageOutline(null), { sections: [], words: 0 });
});
