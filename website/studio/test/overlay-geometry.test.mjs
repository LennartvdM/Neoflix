// The overlay layer's arithmetic (app/components/safeArea.js) and the
// names the save card gives changed files (app/lib/describePath.js).
//
//   node --test studio/test/overlay-geometry.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { hull, distanceToHull, distanceOutside, spotlightEllipse } from '../app/components/safeArea.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const rect = (left, top, w, h) => ({ left, top, right: left + w, bottom: top + h });

test('hull of two rects includes the corridor between them', () => {
  // a 30×30 button at (0,0) and a menu 100×80 below and to the right
  const rects = [rect(0, 0, 30, 30), rect(60, 40, 100, 80)];
  // the diagonal path from the button to the menu's far corner
  for (let t = 0; t <= 1; t += 0.1) {
    const p = [15 + t * (150 - 15), 15 + t * (110 - 15)];
    assert.equal(distanceOutside(p, rects), 0, `point ${p} on the way should be inside`);
  }
  // a point in the notch between them (left of the menu, below the button) is inside the hull too
  assert.equal(distanceOutside([40, 40], rects), 0);
});

test('distance outside grows with the pointer leaving', () => {
  const rects = [rect(100, 100, 50, 20)];
  assert.equal(distanceOutside([125, 110], rects), 0);
  assert.equal(distanceOutside([170, 110], rects), 20);
  assert.equal(Math.round(distanceOutside([153, 123], rects)), 4); // diagonal off a corner: √(3²+3²)
  assert.equal(distanceOutside([125, 60], rects), 40);
});

test('degenerate input', () => {
  assert.equal(distanceOutside([0, 0], []), Infinity);
  assert.equal(distanceOutside([0, 0], [rect(5, 5, 0, 0)]), Infinity); // empty rects are ignored
  assert.equal(distanceToHull([3, 4], [[0, 0]]), 5);
  assert.equal(distanceToHull([5, 3], [[0, 0], [10, 0]]), 3);
  assert.equal(hull([[0, 0], [1, 1], [2, 2]]).length, 2); // collinear → a segment
});

test('hull is counter-clockwise and convex', () => {
  const pts = [[0, 0], [10, 0], [10, 10], [0, 10], [5, 5], [3, 7]];
  const h = hull(pts);
  assert.equal(h.length, 4);
  for (let i = 0; i < h.length; i++) {
    const [a, b, c] = [h[i], h[(i + 1) % h.length], h[(i + 2) % h.length]];
    assert.ok((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0);
  }
});

test('the spotlight ellipse holds the whole word', () => {
  for (const r of [rect(100, 100, 140, 20), rect(10, 10, 18, 18), rect(0, 0, 400, 16)]) {
    const e = spotlightEllipse(r);
    const rx = e.ox * e.stop;
    const ry = e.oy * e.stop;
    for (const [x, y] of [[r.left, r.top], [r.right, r.top], [r.right, r.bottom], [r.left, r.bottom]]) {
      const v = ((x - e.cx) / rx) ** 2 + ((y - e.cy) / ry) ** 2;
      assert.ok(v <= 1, `corner (${x},${y}) of ${JSON.stringify(r)} is in the clear part (${v.toFixed(2)})`);
    }
    assert.ok(e.stop >= 0.45 && e.stop <= 0.85);
  }
});

test('describePath names files the way the editor knows them', async () => {
  await import('./support/register.mjs');
  const { describePath } = await import('../app/lib/describePath.js');
  const { SITE_FILES } = await import('../../studio/core/sitePages.js');
  const SITE_FILE_PATHS = Object.keys(SITE_FILES);
  const pages = { 'docs-content/welcome/quick-start/README.md': { title: 'Quick-start' } };
  assert.deepEqual(describePath('docs-content/welcome/quick-start/README.md', pages), {
    kind: 'doc',
    label: 'Quick-start',
    sub: 'welcome/quick-start/README.md',
    href: '#/docs/welcome/quick-start/README.md',
  });
  assert.equal(describePath('docs-content/welcome/faqs.md').label, 'faqs'); // index not built yet
  assert.equal(describePath('website/pages/home/HomePhone.jsx').label, 'Homepage');
  assert.equal(describePath('docs-content/.gitbook/assets/photo.jpg').kind, 'file');
  assert.equal(describePath('website/vite.config.js').kind, 'other');

  // The site files it names must be the ones the site editors write
  // (their constants live in .jsx files, so read them as text).
  const site = path.join(here, '../app/site');
  const declared = new Set();
  for (const f of ['homeModel.js', 'HomeEditor.jsx', 'NeoflixEditor.jsx', 'PublicationsEditor.jsx', 'SeoEditor.jsx']) {
    for (const m of readFileSync(path.join(site, f), 'utf8').matchAll(/'(website\/[^']+\.(?:js|jsx))'/g)) declared.add(m[1]);
  }
  for (const p of declared) assert.ok(SITE_FILE_PATHS.includes(p), `describePath doesn't know ${p}`);
  // A described page's files are written by the general editor, from site.pages.js itself.
  for (const p of SITE_FILE_PATHS) assert.ok(declared.has(p) || SITE_FILES[p].page.edit, `describePath names ${p}, which no site editor writes`);
});
