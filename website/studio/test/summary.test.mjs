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
  const t2 = insertNode(t, newPageNode('X', 'welcome/x.md'), { inside: qs.node.id });
  assert.ok(serializeSummary(t2).includes("    * [X](welcome/x.md)"));
  // A level's page is named after its folder: its chapters go in that folder, not one deeper.
  const growth = findByPath(t, 'level-3-growth/level-3-growth.md');
  assert.equal(pathForNewPage(t, 'Teaching others', { inside: growth.node.id }, all), 'level-3-growth/teaching-others.md');
  const record = findByPath(t, 'level-2-in-action/record.md');
  assert.equal(pathForNewPage(t, 'Sound', { inside: record.node.id }, all), 'level-2-in-action/record/sound.md');
});

test('levels and phases are read, written back, and set', () => {
  const t = parseSummary(src);
  assert.equal(findByPath(t, 'level-2-in-action/level-2-in-action.md').node.kind, 'level');
  assert.equal(findByPath(t, 'level-2-in-action/record.md').node.kind, 'phase');
  assert.equal(findByPath(t, 'README.md').node.kind, undefined);
  assert.ok(src.includes('* Level: [In Action](level-2-in-action/level-2-in-action.md)\n  * Phase: [Record](level-2-in-action/record.md)\n'));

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
  assert.deepEqual(at('level-2-in-action/level-2-in-action.md'), { role: 'level', number: 'Level 2', canBeLevel: true, canBePhase: false });
  assert.deepEqual(at('level-2-in-action/record.md'), { role: 'phase', number: '', canBeLevel: false, canBePhase: true });
  assert.deepEqual(at('level-2-in-action/5.-preparation-and-consent/README.md'), { role: 'chapter', number: '5', canBeLevel: false, canBePhase: false });
  assert.deepEqual(at('level-2-in-action/5.-preparation-and-consent/5.1-obtain-consent.md'), { role: 'page', number: '5.1', canBeLevel: false, canBePhase: false });
  assert.equal(at('level-1-fundamentals/1.-preproduction/README.md').role, 'chapter');
  assert.equal(at('level-1-fundamentals/1.-preproduction/README.md').canBePhase, true);
  assert.equal(o.size, flatten(t).length);

  // Move chapter 6 to the front of Level 1: it becomes chapter 1, and everything after it shifts by one.
  const six = findByPath(t, 'level-2-in-action/6.-recording-equipment/README.md');
  const one = findByPath(t, 'level-1-fundamentals/1.-preproduction/README.md');
  const o2 = outline(moveNode(t, six.node.id, { before: one.node.id }));
  assert.equal(o2.get('level-2-in-action/6.-recording-equipment/README.md').number, '1');
  assert.equal(o2.get('level-2-in-action/6.-recording-equipment/6.3-wearable-cameras.md').number, '1.3');
  assert.equal(o2.get('level-1-fundamentals/1.-preproduction/README.md').number, '2');
  assert.equal(o2.get('level-2-in-action/5.-preparation-and-consent/README.md').number, '6');
  assert.equal(o2.get('level-2-in-action/7.-creating-footage/README.md').number, '7');
});

test("a table of contents in GitBook's groups still round-trips, and has no levels", () => {
  const old = '# Table of contents\n\n## Welcome\n\n* [Welcome](README.md)\n* [Who](who.md)\n\n## LEVEL 1: Fundamentals\n\n* [1. Pre](pre/README.md)\n  * [1.1 Beyond](pre/beyond.md)\n';
  const t = parseSummary(old);
  assert.equal(serializeSummary(t), old);
  assert.deepEqual([...outline(t).values()].map((v) => [v.role, v.number, v.canBeLevel, v.canBePhase]), Array(4).fill(['page', '', false, false]));
});
