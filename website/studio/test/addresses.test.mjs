// Changing a page's address, and deleting a page, without losing an address
// that was ever public (core/addresses.js). Works on the real toolbox: every
// page is moved once, and both redirect tables must still hold.
//
//   node --test studio/test/addresses.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSummary, flatten } from '../core/summary.js';
import { movedSince, pastOf, planMove, relink, recordMoves, settle, readMoved, readLegacy, slugOf } from '../core/addresses.js';
import { resolveInternalLink } from '../../scripts/lib/compile-docs.mjs';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const DOCS = join(ROOT, 'docs-content');
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const files = readdirSync(DOCS, { recursive: true }).map(String).filter((f) => f.endsWith('.md') && f !== 'SUMMARY.md');
const text = Object.fromEntries(files.map((f) => [f, read(`docs-content/${f}`)]));
const movedText = read('website/pages/toolbox/movedPages.js');
const legacyText = read('website/pages/toolbox/legacySlugMap.js');
const tree = parseSummary(read('docs-content/SUMMARY.md'));
const tables = { moved: readMoved(movedText), legacy: readLegacy(legacyText) };

/** What the build refuses to deploy (scripts/build-route-html.mjs `redirects`), plus: nothing hops twice. */
function holds({ movedText, legacyText }, pages, label) {
  const slugs = new Set(pages.map(slugOf));
  for (const [from, to] of Object.entries(readMoved(movedText))) {
    assert.ok(to === '' || slugs.has(to), `${label}: ${from} → ${to}, no such page`);
    assert.ok(!slugs.has(from), `${label}: ${from} is a page, and redirected`);
  }
  for (const [key, to] of Object.entries(readLegacy(legacyText))) assert.ok(to === '' || slugs.has(to), `${label}: ${key} → ${to}, no such page`);
}
/** Every link and picture of a page: where it leads, as the site works it out. */
const targets = (body, rel, slugs) =>
  [...body.matchAll(/\]\((<[^>\n]+>|[^)\s]+)|\b(?:href|src|url)="([^"\n]+)"/g)].map((m) => {
    const t = (m[1] || m[2]).replace(/^<|>$/g, '');
    if (t.includes('.gitbook/assets/')) return new URL(t, `https://x/docs/${rel}`).pathname;
    return resolveInternalLink(t, rel, slugs)?.href ?? t;
  });
const entries = flatten(tree).filter((e) => e.node.path !== 'README.md');

test('every page can move, sub-pages and all, and every link and old address still arrives', () => {
  const slugsBefore = new Set(files.map(slugOf));
  for (const { node, parent } of entries) {
    const plan = planMove({ node, parent, word: 'Somewhere else', files, ...tables });
    assert.ok(plan.files.has(node.path), node.path);
    const now = (f) => plan.files.get(f) || f;
    const pages = files.map(now);
    assert.equal(new Set(pages).size, files.length, `${node.path}: nothing lands on another page`);
    const next = recordMoves({ movedText, legacyText, files: plan.files, isLive: () => true });
    holds(next, pages, node.path);
    const rows = readMoved(next.movedText);
    for (const [a, b] of plan.files) assert.equal(rows[slugOf(a)], slugOf(b), 'its old address leads to the new one');
    for (const key of Object.keys(tables.moved)) assert.ok(key in rows, `${key} is still answered`);
    assert.equal(settle({ ...next, pages }).movedText, next.movedText, 'and nothing is left to put right');

    const slugs = new Set(pages.map(slugOf));
    const lead = (href) => href.replace(/^\/toolbox\/([^#]*)/, (all, s) => `/toolbox/${slugOf(now(files.find((f) => slugOf(f) === s) || `${s}.md`))}`);
    for (const f of files) {
      const out = relink(text[f], f, now(f), plan.files);
      assert.deepEqual(targets(out, now(f), slugs), targets(text[f], f, slugsBefore).map(lead), `links of ${f} when ${node.path} moves`);
    }
  }
});

test('every page can be deleted, and its address leads to the page above it', () => {
  for (const { node } of entries) {
    const slug = slugOf(node.path);
    const gone = files.filter((f) => slugOf(f) === slug || f.startsWith(`${slug}/`));
    const pages = files.filter((f) => !gone.includes(f));
    const next = settle({ movedText, legacyText, pages, gone });
    holds(next, pages, `without ${node.path}`);
    const rows = readMoved(next.movedText);
    for (const f of gone) assert.ok(slugOf(f) in rows && !slugOf(rows[slugOf(f)]).startsWith(`${slug}/`), f);
    for (const key of Object.keys(tables.moved)) assert.ok(key in rows, `${key} is still answered`);
  }
  assert.deepEqual(settle({ movedText, legacyText, pages: files }), { movedText, legacyText }, 'nothing to do, nothing touched');
});

const MOVED_0 = 'export const MOVED_PAGES = {};\n';
const LEGACY_0 = 'export default {};\n';
const page = (path, title = 'X') => ({ path, title });

test('an address moves on, comes back, and a page nobody has seen leaves no trace', () => {
  const fresh = recordMoves({ movedText: MOVED_0, legacyText: LEGACY_0, files: new Map([['a.md', 'b.md']]), isLive: () => false });
  assert.deepEqual(fresh, { movedText: MOVED_0, legacyText: LEGACY_0 });

  const live = (f) => f === 'a.md';
  const one = recordMoves({ movedText: MOVED_0, legacyText: LEGACY_0, files: new Map([['a.md', 'b.md']]), isLive: live });
  assert.deepEqual(readMoved(one.movedText), { a: 'b' });
  const two = recordMoves({ ...one, files: new Map([['b.md', 'c.md']]), isLive: live });
  assert.deepEqual(readMoved(two.movedText), { a: 'c' }, 'straight to the last one; b was never public');
  const back = planMove({ node: page('c.md'), parent: null, word: 'A', files: ['c.md'], moved: { a: 'c' }, legacy: {} });
  assert.equal(back.slug, 'a', 'its own old address is free for it');
  assert.deepEqual(readMoved(recordMoves({ ...two, files: back.files, isLive: live }).movedText), {});
});

test('an address someone else has, or had, is not given away', () => {
  const files = ['a.md', 'b/README.md', 'b/c.md', 'd.md'];
  const plan = (word, moved = {}, legacy = {}, node = page('a.md')) => planMove({ node, parent: null, word, files, moved, legacy }).slug;
  assert.equal(plan('B'), 'b-2');
  assert.equal(plan('Old', { old: 'd' }), 'old-2');
  assert.equal(plan('Old', { 'old/one': 'd' }), 'old-2', 'nor the folder of one');
  assert.equal(plan('Quick start', {}, { 'Quick-Start': 'd' }), 'quick-start-2');
  assert.equal(plan('Summary'), 'summary-2');
  assert.equal(plan('A'), 'a');
  // the page stands under another one now: its address says so
  const moved = planMove({ node: page('a.md'), parent: page('b/README.md'), word: 'A', files, moved: {}, legacy: {} });
  assert.deepEqual([...moved.files], [['a.md', 'b/a.md']]);
  // a change taken back: the page is there again, so its redirect goes
  assert.deepEqual(readMoved(settle({ movedText: "export const MOVED_PAGES = {\n  'a': 'b',\n};\n", legacyText: LEGACY_0, pages: files }).movedText), {});
});

test('links are rewritten only where they must be', () => {
  const map = new Map([['a/b.md', 'c.md'], ['a/b/x.md', 'c/x.md']]);
  assert.equal(relink('See [B](a/b.md#part) and [y](y.md), `code`.', 'README.md', 'README.md', map), 'See [B](c.md#part) and [y](y.md), `code`.');
  assert.equal(relink('{% content-ref url="b.md" %}[b.md](b.md){% endcontent-ref %}', 'a/z.md', 'a/z.md', map), '{% content-ref url="../c.md" %}[../c.md](../c.md){% endcontent-ref %}');
  assert.equal(
    relink('---\ncover: >-\n  ../.gitbook/assets/i (1).png\n---\n![p](<../.gitbook/assets/i (1).png>) [x](b/x.md) [m](mailto:q@x.y) [t](/toolbox/a) [r](broken-reference)', 'a/b.md', 'c.md', map),
    '---\ncover: >-\n  .gitbook/assets/i (1).png\n---\n![p](<.gitbook/assets/i (1).png>) [x](c/x.md) [m](mailto:q@x.y) [t](/toolbox/a) [r](broken-reference)'
  );
});

test('a moved page’s history goes on under the names it had', async () => {
  const day = (n) => new Date(2026, 0, n).toISOString();
  const v = (sha, n) => ({ sha, date: day(n) });
  const saves = {
    'new/name.md': [v('s6', 6), v('move2', 5)],
    'name.md': [v('move2', 5), v('s4', 4), v('move1', 3)],
    'old/README.md': [v('move1', 3), v('s2', 2), v('s1', 1)],
    // a page that was deleted: its address leads here, its past doesn't belong here
    'new/name/gone.md': [v('deleted', 5), v('g1', 1)],
  };
  const moved = { name: 'new/name', old: 'new/name', 'new/name/gone': 'new/name', other: 'elsewhere' };
  const asked = [];
  const list = async (rel) => asked.push(rel) && (saves[rel] || []);
  const past = async (rel, files = saves, limit) => (await pastOf({ rel, moved, list: async (r) => (await list(r), files[r] || []), limit })).map((x) => `${x.sha} ${x.at}`);
  const all = ['s6 new/name.md', 'move2 new/name.md', 's4 name.md', 'move1 name.md', 's2 old/README.md', 's1 old/README.md'];
  assert.deepEqual(await past('new/name.md'), all);
  assert.ok(!asked.includes('other.md'));
  assert.deepEqual(await past('new/name.md', saves, 4), all.slice(0, 4));
  // Moved a moment ago, and not saved yet.
  assert.deepEqual(await past('new/name.md', { 'name.md': [v('s4', 4), v('move1', 3)], 'old/README.md': saves['old/README.md'] }), ['s4 name.md', 'move1 name.md', 's2 old/README.md', 's1 old/README.md']);
  // There and back: the time in between stands between.
  const back = { 'new/name.md': [v('back', 5), v('away', 3), v('s1', 1)], 'name.md': [v('back', 5), v('s4', 4), v('away', 3)] };
  assert.deepEqual(await past('new/name.md', back), ['back new/name.md', 's4 name.md', 'away name.md', 's1 new/name.md']);
  // A page that never moved asks for nothing else.
  asked.length = 0;
  await past('elsewhere/else.md');
  assert.deepEqual(asked, ['elsewhere/else.md']);
});

test('an older version’s links lead to where those pages are now', () => {
  const now = movedSince(['a/b/c.md', 'a/d/README.md', 'same.md'], { '1.-old/5.1-c': 'a/b/c', '1.-old/d': 'a/d', same: 'a/d' });
  const text = '[c](5.1-c.md#x) [d](d/README.md) [d](d.md) [same](../same.md) [gone](nowhere.md) ![p](../.gitbook/assets/p.png)';
  assert.equal(relink(text, '1.-old/e.md', 'a/b/e.md', now), '[c](c.md#x) [d](../d/README.md) [d](../d/README.md) [same](../../same.md) [gone](../../1.-old/nowhere.md) ![p](../../.gitbook/assets/p.png)');
});
