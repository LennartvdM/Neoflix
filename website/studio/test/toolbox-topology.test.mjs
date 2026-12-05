/**
 * The toolbox's shape (pages/toolbox/topology.js): levels, phases, chapters
 * and pages, and the numbers nobody types. Tested on small hand-made
 * trees, and on the real table of contents.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSummary } from '../../scripts/lib/compile-docs.mjs';
import { blockLabel, buildTopology, locate, nameOf, numberOf, openFor, trailOf } from '../../pages/toolbox/topology.js';

const DOCS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../docs-content');
const SUMMARY = fs.readFileSync(path.join(DOCS, 'SUMMARY.md'), 'utf8');
const REAL = buildTopology(parseSummary(SUMMARY, new Set()));
const toc = (md) => buildTopology(parseSummary(md, new Set()));

const L2 = 'level-2-in-action';

test('the real toolbox: a welcome and three levels, each with a page of its own', () => {
  assert.deepEqual(REAL.map((b) => [b.kind, blockLabel(b)]), [
    ['section', 'Welcome'],
    ['level', 'Level 1 · Fundamentals'],
    ['level', 'Level 2 · In Action'],
    ['level', 'Level 3 · Growth'],
  ]);
  assert.deepEqual(REAL.map((b) => b.slug), ['', 'level-1-fundamentals/level-1-fundamentals', `${L2}/${L2}`, 'level-3-growth/level-3-growth']);
  assert.deepEqual(REAL.map((b) => b.chapters), [null, { from: 1, to: 4 }, { from: 5, to: 16 }, { from: 17, to: 18 }]);
});

test('the real toolbox: Level 2 runs in three phases, and only Level 2', () => {
  const [welcome, one, two, three] = REAL;
  assert.deepEqual(two.groups.map((g) => g.title), ['Record', 'Reflect', 'Refine']);
  assert.deepEqual(two.groups.map((g) => g.slug), [`${L2}/record`, `${L2}/reflect`, `${L2}/refine`]);
  assert.deepEqual(two.groups.map((g) => g.pages.map((pg) => pg.num)), [['5', '6', '7', '8', '9'], ['10', '11'], ['12', '13', '14', '15', '16']]);
  for (const b of [welcome, one, three]) assert.deepEqual(b.groups.map((g) => g.title), [''], b.title);
  assert.deepEqual(one.groups[0].pages.map((pg) => pg.num), ['1', '2', '3', '4']);
  // The welcome is not a level: nothing in it is numbered.
  assert.ok(welcome.groups[0].pages.every((pg) => pg.num === '' && pg.children.every((c) => c.num === '')));
});

test('the real toolbox: nobody types a number, in the tree or in a heading', () => {
  const typed = /^\s*(\d+(\.\d+)*\.?\s|level\s+\d)/i;
  for (const line of SUMMARY.split('\n')) {
    const m = line.match(/\[(.*)\]\((.*)\)\s*$/);
    if (!m) continue;
    assert.doesNotMatch(m[1], typed, line);
    // …and the page is headed with the very name the tree gives it.
    const h1 = fs.readFileSync(path.join(DOCS, m[2].replace(/^<|>$/g, '')), 'utf8').match(/^# (.*)$/m);
    assert.equal(h1 && h1[1].trim(), m[1], m[2]);
  }
});

test('the real toolbox: every page has a place, a name and a way to it', () => {
  const slugs = [];
  const walk = (pages) => pages.forEach((pg) => { slugs.push(pg.slug); walk(pg.children); });
  for (const b of REAL) {
    if (b.slug != null) slugs.push(b.slug);
    for (const g of b.groups) {
      if (g.slug != null) slugs.push(g.slug);
      walk(g.pages);
    }
  }
  assert.equal(new Set(slugs).size, slugs.length);
  assert.equal(slugs.length, SUMMARY.split('\n').filter((l) => /\]\(/.test(l)).length);
  for (const slug of slugs) {
    assert.ok(locate(REAL, slug), slug);
    assert.ok(nameOf(REAL, slug), slug);
    assert.ok(openFor(REAL, slug)[0].startsWith('block:'), slug);
  }
});

test('names and numbers: a level, a phase, a chapter, a page', () => {
  assert.equal(nameOf(REAL, ''), 'Welcome');
  assert.equal(nameOf(REAL, `${L2}/${L2}`), 'Level 2 · In Action');
  assert.equal(nameOf(REAL, `${L2}/record`), 'Record');
  assert.equal(nameOf(REAL, `${L2}/5.-preparation-and-consent`), '5. Preparation and Consent');
  assert.equal(nameOf(REAL, `${L2}/5.-preparation-and-consent/5.1-obtain-consent`), '5.1 Obtain Consent');
  assert.equal(nameOf(REAL, `${L2}/13.1-the-neoflix-approach`), '13. The Neoflix approach');
  assert.equal(nameOf(REAL, 'welcome/quick-start/faqs'), "FAQ's");
  assert.equal(nameOf(REAL, 'nowhere'), null);

  assert.equal(numberOf(REAL, `${L2}/${L2}`), 'Level 2');
  assert.equal(numberOf(REAL, `${L2}/record`), '');
  assert.equal(numberOf(REAL, `${L2}/6.-recording-equipment`), '6');
  assert.equal(numberOf(REAL, `${L2}/6.-recording-equipment/6.3-wearable-cameras`), '6.3');
  assert.equal(numberOf(REAL, ''), '');
  assert.equal(numberOf(REAL, 'welcome/who-is-this-for'), '');
  assert.equal(numberOf(REAL, 'nowhere'), '');
});

test('the way to a page: level, phase, chapter — without the page itself', () => {
  const titles = (slug) => trailOf(REAL, slug).map((t) => t.title);
  assert.deepEqual(titles(`${L2}/6.-recording-equipment/6.1-fixed-cameras`), ['Level 2 · In Action', 'Record', '6. Recording equipment']);
  assert.deepEqual(titles(`${L2}/10.-previewing`), ['Level 2 · In Action', 'Reflect']);
  assert.deepEqual(titles(`${L2}/reflect`), ['Level 2 · In Action']);
  assert.deepEqual(titles(`${L2}/${L2}`), []);
  assert.deepEqual(titles('level-1-fundamentals/1.-preproduction/1.2-use-cases'), ['Level 1 · Fundamentals', '1. Preproduction']);
  assert.deepEqual(titles('welcome/quick-start/faqs'), ['Welcome', 'Quick-start']);
  assert.deepEqual(titles(''), []);
  assert.deepEqual(titles('nowhere'), []);
  // Every step can be gone to.
  for (const t of trailOf(REAL, `${L2}/6.-recording-equipment/6.1-fixed-cameras`)) assert.ok(locate(REAL, t.slug), t.title);
});

test('what has to be open for a page to show', () => {
  const block = `block:${L2}/${L2}`;
  assert.deepEqual(openFor(REAL, `${L2}/6.-recording-equipment/6.1-fixed-cameras`), [block, `${L2}/6.-recording-equipment`]);
  // A chapter with pages under it opens itself; one without has nothing to open.
  assert.deepEqual(openFor(REAL, `${L2}/6.-recording-equipment`), [block, `${L2}/6.-recording-equipment`]);
  assert.deepEqual(openFor(REAL, `${L2}/14.-education-and-training`), [block]);
  assert.deepEqual(openFor(REAL, `${L2}/record`), [block]);
  assert.deepEqual(openFor(REAL, ''), ['block:']);
  assert.deepEqual(openFor(REAL, 'nowhere'), []);
});

test('numbers follow the order: move a chapter, add a level, and everything after is recounted', () => {
  const t = toc(`# Table of contents

* [Welcome](README.md)
  * [About](about.md)
* Level: [Basics](basics.md)
  * [Cameras](cameras.md)
    * [Fixed](fixed.md)
    * [Mobile](mobile.md)
      * [Phones](phones.md)
  * [Consent](consent.md)
* [Intermission](intermission.md)
  * [Coffee](coffee.md)
* Level: [Practice](practice.md)
  * [Before you start](before.md)
  * Phase: [Share](share.md)
    * [Workshops](workshops.md)
  * [Afterwards](afterwards.md)
* Level: [Empty](empty.md)
`);
  assert.deepEqual(t.map(blockLabel), ['Welcome', 'Level 1 · Basics', 'Intermission', 'Level 2 · Practice', 'Level 3 · Empty']);
  assert.deepEqual(t.map((b) => b.chapters), [null, { from: 1, to: 2 }, null, { from: 3, to: 5 }, null]);
  assert.equal(nameOf(t, 'cameras'), '1. Cameras');
  assert.equal(nameOf(t, 'mobile'), '1.2 Mobile');
  assert.equal(nameOf(t, 'phones'), '1.2.1 Phones');
  assert.equal(nameOf(t, 'consent'), '2. Consent');
  // A block that is not a level sits between two levels without taking a number, or giving any.
  assert.equal(nameOf(t, 'coffee'), 'Coffee');
  // Chapters before a phase, in it and after it: counted straight through, grouped as they stand.
  assert.deepEqual(t[3].groups.map((g) => [g.title, g.pages.map((pg) => pg.name)]), [
    ['', ['3. Before you start']],
    ['Share', ['4. Workshops']],
    ['', ['5. Afterwards']],
  ]);
  assert.deepEqual(trailOf(t, 'workshops').map((x) => x.title), ['Level 2 · Practice', 'Share']);
  assert.deepEqual(trailOf(t, 'afterwards').map((x) => x.title), ['Level 2 · Practice']);
  assert.deepEqual(t[4].groups, []);
});

test('the two words mean something only where they can: a level at the top, a phase right under a block', () => {
  const t = toc(`* [Welcome](README.md)
  * Level: [Not a level here](a.md)
    * Phase: [Not a phase here](b.md)
* Level: [One](one.md)
  * [Chapter](c.md)
    * Phase: [Just a page](d.md)
`);
  assert.deepEqual(t.map((b) => b.kind), ['section', 'level']);
  assert.deepEqual(t[0].groups.map((g) => g.title), ['']);
  assert.equal(nameOf(t, 'a'), 'Not a level here');
  assert.equal(nameOf(t, 'b'), 'Not a phase here');
  assert.equal(nameOf(t, 'd'), '1.1 Just a page');
});

test('a table of contents still in GitBook\'s groups is shown as plain sections: nothing is guessed from names', () => {
  const t = toc(`# Table of contents

## LEVEL 1: Fundamentals

* [LEVEL 1: FUNDAMENTALS](l1.md)
* [1. Preproduction](pre.md)
  * [1.1 Beyond](beyond.md)
* [RECORD](record.md)
`);
  assert.equal(t.length, 1);
  assert.equal(t[0].kind, 'section');
  assert.equal(t[0].slug, null);
  assert.equal(t[0].key, 'group:LEVEL 1: Fundamentals');
  assert.deepEqual(t[0].groups.map((g) => [g.title, g.pages.map((pg) => pg.name)]), [['', ['LEVEL 1: FUNDAMENTALS', '1. Preproduction', 'RECORD']]]);
  assert.deepEqual(trailOf(t, 'beyond'), [{ title: 'LEVEL 1: Fundamentals', slug: null }, { title: '1. Preproduction', slug: 'pre' }]);
});

test('empty and missing input', () => {
  assert.deepEqual(buildTopology(undefined), []);
  assert.deepEqual(toc(''), []);
  assert.equal(locate([], 'x'), null);
});
