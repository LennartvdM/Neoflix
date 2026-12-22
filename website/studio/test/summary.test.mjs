import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseSummary, serializeSummary, moveNode, findByPath, pathForNewPage, insertNode, newPageNode, flatten, setKind, outline } from '../core/summary.js';

const src = readFileSync(new URL('../../../docs-content/SUMMARY.md', import.meta.url), 'utf8');

test('SUMMARY.md round-trips byte-for-byte', () => {
  assert.equal(serializeSummary(parseSummary(src)), src);
});

test('moving a page reorders only its line', () => {
  const t = parseSummary(src);
  const faqs = findByPath(t, 'welcome/quick-start/faqs.md');
  const who = findByPath(t, 'welcome/who-is-this-for.md');
  const moved = serializeSummary(moveNode(t, faqs.node.id, { before: who.node.id }));
  assert.ok(moved.includes("* [Welcome](README.md)\n  * [FAQ's](welcome/quick-start/faqs.md)\n  * [Who is this for?]"));
  assert.equal(moved.split('\n').length, src.split('\n').length);
});

test('a page cannot move into its own subtree', () => {
  const t = parseSummary(src);
  const qs = findByPath(t, 'welcome/quick-start/README.md');
  const faqs = findByPath(t, 'welcome/quick-start/faqs.md');
  assert.equal(serializeSummary(moveNode(t, qs.node.id, { inside: faqs.node.id })), src);
});

test('new page paths follow the tree', () => {
  const t = parseSummary(src);
  const qs = findByPath(t, 'welcome/quick-start/README.md');
  const faqs = findByPath(t, 'welcome/quick-start/faqs.md');
  const all = flatten(t).map((e) => e.node.path);
  assert.equal(pathForNewPage(t, 'Getting Started!', { inside: qs.node.id }, all), 'welcome/quick-start/getting-started.md');
  assert.equal(pathForNewPage(t, 'Sub', { inside: faqs.node.id }, all), 'welcome/quick-start/faqs/sub.md');
  assert.equal(pathForNewPage(t, 'FAQs', { after: faqs.node.id }, [...all, 'welcome/quick-start/faqs.md']), 'welcome/quick-start/faqs-2.md');
  // An address never carries a typed number, a dot or a name that only differs by capitals.
  const at = (title, taken = all) => pathForNewPage(t, title, { inside: qs.node.id }, taken);
  assert.equal(at('5.2 Consent'), 'welcome/quick-start/5-2-consent.md');
  assert.equal(at('5. Consent'), 'welcome/quick-start/consent.md');
  assert.equal(at('10 tips e.g. for nurses…'), 'welcome/quick-start/10-tips-e-g-for-nurses.md');
  assert.equal(at('Readme'), 'welcome/quick-start/readme-2.md');
  assert.equal(at('???'), 'welcome/quick-start/page.md');
  const t2 = insertNode(t, newPageNode('X', 'welcome/x.md'), { inside: qs.node.id });
  assert.ok(serializeSummary(t2).includes("    * [X](welcome/x.md)"));
  // A new page's address follows the course: a level's chapter in the level's folder, a phase's in the phase's.
  const growth = findByPath(t, 'growth/README.md');
  assert.equal(pathForNewPage(t, 'Teaching others', { inside: growth.node.id }, all), 'growth/teaching-others.md');
  const record = findByPath(t, 'in-action/record/README.md');
  assert.equal(pathForNewPage(t, 'Sound', { inside: record.node.id }, all), 'in-action/record/sound.md');
  // Beside a level is the top; beside a chapter is its phase; inside the front page is welcome/.
  assert.equal(pathForNewPage(t, 'Mastery', { after: growth.node.id }, all), 'mastery.md');
  assert.equal(pathForNewPage(t, 'Sound', { after: findByPath(t, 'in-action/record/creating-footage/README.md').node.id }, all), 'in-action/record/sound.md');
  assert.equal(pathForNewPage(t, 'Glossary', { inside: findByPath(t, 'README.md').node.id }, all), 'welcome/glossary.md');
  // An address that redirects is taken, like a file is.
  assert.equal(pathForNewPage(t, 'Record', { after: growth.node.id }, [...all, 'record.md']), 'record-2.md');
});

test('levels and phases are read, written back, and set', () => {
  const t = parseSummary(src);
  assert.equal(findByPath(t, 'in-action/README.md').node.kind, 'level');
  assert.equal(findByPath(t, 'in-action/record/README.md').node.kind, 'phase');
  assert.equal(findByPath(t, 'README.md').node.kind, undefined);
  assert.ok(src.includes('* Level: [In Action](in-action/README.md)\n  * Phase: [Record](in-action/record/README.md)\n'));

  const welcome = findByPath(t, 'README.md');
  const made = setKind(t, welcome.node.id, 'level');
  assert.ok(serializeSummary(made).includes('* Level: [Welcome](README.md)\n'));
  assert.equal(serializeSummary(setKind(made, welcome.node.id, null)), src);
  assert.equal(serializeSummary(t), src); // setKind never edits the tree it was given
});

test('the outline: what every page is, and its number — counted, and recounted when the tree changes', () => {
  const t = parseSummary(src);
  const o = outline(t);
  const at = (p) => o.get(p);
  assert.deepEqual(at('README.md'), { role: 'block', number: '', canBeLevel: true, canBePhase: false });
  assert.deepEqual(at('welcome/who-is-this-for.md'), { role: 'page', number: '', canBeLevel: false, canBePhase: true });
  assert.deepEqual(at('in-action/README.md'), { role: 'level', number: 'Level 2', canBeLevel: true, canBePhase: false });
  assert.deepEqual(at('in-action/record/README.md'), { role: 'phase', number: '', canBeLevel: false, canBePhase: true });
  assert.deepEqual(at('in-action/record/preparation-and-consent/README.md'), { role: 'chapter', number: '5', canBeLevel: false, canBePhase: false });
  assert.deepEqual(at('in-action/record/preparation-and-consent/obtain-consent.md'), { role: 'page', number: '5.1', canBeLevel: false, canBePhase: false });
  assert.equal(at('fundamentals/preproduction/README.md').role, 'chapter');
  assert.equal(at('fundamentals/preproduction/README.md').canBePhase, true);
  assert.equal(o.size, flatten(t).length);

  // Move chapter 6 to the front of Level 1: it becomes chapter 1, and everything after it shifts by one.
  const six = findByPath(t, 'in-action/record/recording-equipment/README.md');
  const one = findByPath(t, 'fundamentals/preproduction/README.md');
  const o2 = outline(moveNode(t, six.node.id, { before: one.node.id }));
  assert.equal(o2.get('in-action/record/recording-equipment/README.md').number, '1');
  assert.equal(o2.get('in-action/record/recording-equipment/wearable-cameras.md').number, '1.3');
  assert.equal(o2.get('fundamentals/preproduction/README.md').number, '2');
  assert.equal(o2.get('in-action/record/preparation-and-consent/README.md').number, '6');
  assert.equal(o2.get('in-action/record/creating-footage/README.md').number, '7');
});

test("a table of contents in GitBook's groups still round-trips, and has no levels", () => {
  const old = '# Table of contents\n\n## Welcome\n\n* [Welcome](README.md)\n* [Who](who.md)\n\n## LEVEL 1: Fundamentals\n\n* [1. Pre](pre/README.md)\n  * [1.1 Beyond](pre/beyond.md)\n';
  const t = parseSummary(old);
  assert.equal(serializeSummary(t), old);
  assert.deepEqual([...outline(t).values()].map((v) => [v.role, v.number, v.canBeLevel, v.canBePhase]), Array(4).fill(['page', '', false, false]));
});
