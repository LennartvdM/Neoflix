import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseSummary, serializeSummary, moveNode, findByPath, pathForNewPage, insertNode, newPageNode, flatten } from '../core/summary.js';

const src = readFileSync(new URL('../../../docs-content/SUMMARY.md', import.meta.url), 'utf8');

test('SUMMARY.md round-trips byte-for-byte', () => {
  assert.equal(serializeSummary(parseSummary(src)), src);
});

test('moving a page reorders only its line', () => {
  const t = parseSummary(src);
  const faqs = findByPath(t, 'welcome/quick-start/faqs.md');
  const who = findByPath(t, 'welcome/who-is-this-for.md');
  const moved = serializeSummary(moveNode(t, faqs.node.id, { before: who.node.id }));
  assert.ok(moved.includes("* [Welcome](README.md)\n* [FAQ's](welcome/quick-start/faqs.md)\n* [Who is this for?]"));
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
  assert.ok(serializeSummary(t2).includes("  * [X](welcome/x.md)"));
});
