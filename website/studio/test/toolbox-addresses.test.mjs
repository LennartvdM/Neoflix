/**
 * A toolbox page's address is its file path, and every address a page
 * has ever had still answers: pages/toolbox/movedPages.js (files that
 * moved) and legacySlugMap.js (the Framer- and iframe-era names) send
 * the old ones on. These tests read the real docs-content/ and hold
 * both tables to it — a redirect that points nowhere, hops twice, or
 * sits where a live page is fails here, before it fails a QR code.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pageSlugFromRelPath } from '../../scripts/lib/compile-docs.mjs';
import { MOVED_PAGES } from '../../pages/toolbox/movedPages.js';
import legacySlugMap from '../../pages/toolbox/legacySlugMap.js';
import { followMoves } from '../../pages/toolbox/blocks/checklistKeys.js';

const DOCS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../docs-content');

function pageFiles(dir = '') {
  return fs.readdirSync(path.join(DOCS, dir), { withFileTypes: true }).flatMap((e) => {
    const rel = dir ? `${dir}/${e.name}` : e.name;
    if (e.isDirectory()) return e.name.startsWith('.') ? [] : pageFiles(rel);
    return e.name.endsWith('.md') && rel !== 'SUMMARY.md' ? [rel] : [];
  });
}

const SLUGS = new Set(pageFiles().map(pageSlugFromRelPath));
const LOWER = new Set([...SLUGS].map((s) => s.toLowerCase()));

test('no address carries a typed number', () => {
  // The course is counted (topology.js); an address that says "5.-" or
  // "level-2-" goes stale the day a chapter moves.
  const numbered = [...SLUGS].filter((s) => s.split('/').some((seg) => /^\d/.test(seg) || /^level-\d/.test(seg)));
  assert.deepEqual(numbered, []);
});

test('every address a page has moved away from leads to a page that exists', () => {
  for (const [from, to] of Object.entries(MOVED_PAGES)) {
    assert.ok(SLUGS.has(to), `${from} → ${to}: no such page`);
    assert.ok(!LOWER.has(from.toLowerCase()), `${from}: a page lives here, so the redirect would never fire`);
    assert.ok(!(to in MOVED_PAGES), `${from} → ${to} → ${MOVED_PAGES[to]}: point it straight at the last one`);
  }
});

test('the 66 numbered GitBook addresses are all still answered', () => {
  // The move of 2026-12. Rows are never removed (movedPages.js).
  const gitbook = Object.keys(MOVED_PAGES).filter((s) => /^level-[123]-/.test(s));
  assert.equal(gitbook.length, 66);
  assert.equal(MOVED_PAGES['level-2-in-action/6.-recording-equipment/6.2-mobile-cameras'], 'in-action/record/recording-equipment/mobile-cameras');
  assert.equal(MOVED_PAGES['level-1-fundamentals/level-1-fundamentals'], 'fundamentals');
});

test('the older PascalDash names go straight to today\'s addresses', () => {
  for (const [key, to] of Object.entries(legacySlugMap)) {
    assert.ok(to === '' || SLUGS.has(to), `${key} → ${to}: no such page`);
    // Netlify matches redirect paths without regard to case, and never
    // lets a redirect shadow a file that exists.
    assert.ok(!LOWER.has(key.toLowerCase()), `/toolbox/${key} is also where a page lives`);
  }
});

test('a reader\'s ticks follow the page to its new address', () => {
  const old = 'level-2-in-action/5.-preparation-and-consent/5.1-obtain-consent';
  const now = MOVED_PAGES[old];
  // Filed under the old address: read as the page's own, the old entry gone.
  assert.deepEqual(followMoves({ [old]: ['a', 'b'], 'welcome/quick-start': ['c'] }, MOVED_PAGES), { [now]: ['a', 'b'], 'welcome/quick-start': ['c'] });
  // Ticked again since the move: the newer ticks win.
  assert.deepEqual(followMoves({ [old]: ['a'], [now]: ['z'] }, MOVED_PAGES), { [now]: ['z'] });
  // Nothing moved: the very same object, nothing rewritten.
  const store = { [now]: ['a'] };
  assert.equal(followMoves(store, MOVED_PAGES), store);
});
