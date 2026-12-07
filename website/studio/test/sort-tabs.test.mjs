// Dragging sections into a new order in the Studio's site pages
// (studio/app/site/sortTabs.js): which drops are allowed, and what each
// writes to the content files.
//
//   node --test studio/test/sort-tabs.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { placeDrop, publicationsTabs, planPublicationsMove, partsInOrder, singleMove, moved } from '../app/site/sortTabs.js';
import { getItems, moveItem, setField } from '../core/jsfields.js';

const ORDER = ['a', 'b', 'c', 'd'];
const SECTIONS = [{ id: 'preface' }, ...ORDER.map((id) => ({ id }))];
const tabsFor = (parts, order = ORDER) => publicationsTabs({ parts, order, sections: SECTIONS, isPaper: (id) => id !== 'preface' });
const keys = (tabs) => tabs.map((t) => t.key).join(' ');

test('the tabs follow the stored order of the parts and the papers, numbered by it', () => {
  assert.equal(keys(tabsFor(['heading', 'preface', 'papers'])), 'intro preface papers a b c d', 'the papers headed by their own tab');
  assert.equal(keys(tabsFor(['papers', 'preface'])), 'papers a b c d preface intro', 'a part left out goes at the end');
  assert.equal(keys(tabsFor(undefined)), 'intro preface papers a b c d');
  const t = tabsFor([], ['c', 'a', 'b', 'd']);
  assert.deepEqual(
    t.filter((x) => x.kind === 'paper').map((x) => [x.id, x.n]),
    [
      ['c', 1],
      ['a', 2],
      ['b', 3],
      ['d', 4],
    ]
  );
});

test('the page heading dragged below the preface swaps the two parts and leaves the papers', () => {
  const parts = ['heading', 'preface', 'papers'];
  const plan = planPublicationsMove(tabsFor(parts), 0, 1, { parts, order: ORDER });
  assert.deepEqual(plan, { to: 1, parts: ['preface', 'heading', 'papers'] });
});

test('a paper moves among the papers and renumbers them; it never leaves their run', () => {
  const parts = ['heading', 'preface', 'papers'];
  const tabs = tabsFor(parts);
  assert.deepEqual(planPublicationsMove(tabs, 3, 5, { parts, order: ORDER }), { to: 5, order: ['b', 'c', 'a', 'd'] });
  assert.deepEqual(planPublicationsMove(tabs, 6, 0, { parts, order: ORDER }), { to: 3, order: ['d', 'a', 'b', 'c'] }, 'dropped on the heading: first paper, under the papers’ own heading');
  assert.equal(planPublicationsMove(tabs, 3, 2, { parts, order: ORDER }), null, 'the first paper dropped on the papers’ heading stays put');
  assert.equal(planPublicationsMove(tabs, 2, 0, { parts, order: ORDER }), null, 'the papers’ heading doesn’t move by itself');
});

test('a part dropped inside the run of papers goes to the nearer end', () => {
  const parts = ['heading', 'preface', 'papers'];
  const tabs = tabsFor(parts);
  assert.deepEqual(planPublicationsMove(tabs, 0, 2, { parts, order: ORDER })?.parts, ['preface', 'heading', 'papers'], 'on the papers’ heading: above the papers');
  assert.deepEqual(planPublicationsMove(tabs, 0, 3, { parts, order: ORDER })?.parts, ['preface', 'heading', 'papers'], 'just inside the top: above the papers');
  assert.deepEqual(planPublicationsMove(tabs, 0, 5, { parts, order: ORDER })?.parts, ['preface', 'papers', 'heading'], 'nearer the bottom: below them');
  assert.deepEqual(planPublicationsMove(tabs, 1, 6, { parts, order: ORDER })?.parts, ['heading', 'papers', 'preface']);
});

test('a pinned item stays where it is and nothing passes it', () => {
  const pinned = (i) => i === 4;
  assert.equal(placeDrop({ count: 5, from: 4, to: 0, pinned }), null);
  assert.equal(placeDrop({ count: 5, from: 0, to: 4, pinned }), 3, 'Contact stays last');
  assert.equal(placeDrop({ count: 5, from: 1, to: 3, pinned }), 3);
  assert.equal(placeDrop({ count: 5, from: 3, to: 99, pinned }), 3);
});

test('a reorder is written as one move where it can be, so only those characters change', () => {
  assert.deepEqual(singleMove(['h', 'p', 'x'], ['p', 'h', 'x']), { from: 0, to: 1 });
  assert.deepEqual(singleMove(ORDER, moved(ORDER, 3, 0)), { from: 3, to: 0 });
  assert.equal(singleMove(['a', 'b', 'c'], ['c', 'b', 'a']), null);
  assert.deepEqual(partsInOrder(['papers', 'papers', 'nonsense']), ['papers', 'heading', 'preface']);
});

test('on the real files: the parts and the papers are arrays the Studio can move', () => {
  const content = readFileSync(new URL('../../pages/publications/content.js', import.meta.url), 'utf8');
  const records = readFileSync(new URL('../../pages/publications/records.js', import.meta.url), 'utf8');
  const parts = getItems(content, 'PUBLICATIONS_PARTS');
  assert.deepEqual([...parts].sort(), ['heading', 'papers', 'preface'], 'all three, in whatever order the editor left them');
  const after = moveItem(content, 'PUBLICATIONS_PARTS', 0, 1);
  assert.deepEqual(getItems(after, 'PUBLICATIONS_PARTS'), [parts[1], parts[0], parts[2]]);
  assert.equal(after.length, content.length, 'only the two words swapped');
  const order = getItems(records, 'publicationOrder');
  assert.equal(order.length, 6);
  assert.deepEqual(getItems(moveItem(records, 'publicationOrder', 5, 0), 'publicationOrder'), [order[5], ...order.slice(0, 5)]);
  assert.deepEqual(getItems(setField(content, 'PUBLICATIONS_PARTS', ['papers', 'heading', 'preface']), 'PUBLICATIONS_PARTS'), ['papers', 'heading', 'preface']);
});
