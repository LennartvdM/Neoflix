// The texts a new site starts with, in the other language: only the ones
// nobody has changed, and there and back again.
//
//   node --test studio/test/example-words.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { alsoSaid, examplesIn, putPage, putWords } from '../core/exampleWords.js';
import { progress } from '../core/firstSteps.js';
import { textsOf } from '../core/replace.js';

const STARTER = new URL('../../../starter/', import.meta.url); // only where the starter is made
const read = (path) => readFileSync(new URL(path, STARTER), 'utf8');

test('only a text that is still the example changes', () => {
  const nl = examplesIn('nl');
  const src = "export const HOME = { lede: 'Our own words', button: 'Open the toolbox', photo: '/x.png' };\nexport const T = { title: `Stories | ${SITE_NAME}` };\n";
  const { text, count } = putWords(src, ['HOME', 'T'], nl);
  assert.equal(count, 2);
  assert.equal(text, src.replace('Open the toolbox', 'Open de toolbox').replace('Stories |', 'Verhalen |'));
  assert.deepEqual(putWords(text, ['HOME', 'T'], nl), { text, count: 0 });
  assert.equal(putWords(text, ['HOME', 'T'], examplesIn('en')).text, src);
  assert.deepEqual(putPage('# Welcome\n\nWelcome to our ward.\n', nl), { text: '# Welkom\n\nWelcome to our ward.\n', count: 1 });
  assert.equal(examplesIn('xx').size, 0);
});

test('an example in another language isn’t filled in yet', () => {
  const [step] = [{ title: 'page', words: [{ file: 'a.md', is: 'This is the first page of the toolbox.' }] }];
  const there = alsoSaid('This is the first page of the toolbox.');
  assert.ok(there.length);
  for (const t of there) assert.equal(progress([step], { 'a.md': `# Hi\n\n${t}\n` }, {})[0].done, false);
  assert.equal(progress([step], { 'a.md': '# Hi\n\nOnze eigen woorden.\n' }, {})[0].done, true);
});

test('every text of the starter has its translation, and nothing is translated that isn’t there', { skip: !existsSync(STARTER) }, async () => {
  const { SITE_PAGES } = await import(new URL('website/site.pages.js', STARTER));
  const nl = examplesIn('nl');
  const back = examplesIn('en');
  const same = new Set(['New site', 'hello@example.org', 'en', 'Privacy | ${SITE_NAME}', 'Toolbox | ${SITE_NAME}', '${SITE_NAME}', 'heading', 'preface', 'papers']);
  const found = new Set();
  for (const [path, { names }] of SITE_PAGES.flatMap((p) => Object.entries(p.files))) {
    const src = read(path);
    for (const { text } of textsOf(src, names, { joined: true })) found.add(text);
    const there = putWords(src, names, nl);
    assert.equal(putWords(there.text, names, back).text, src, path);
  }
  const page = read('docs-content/README.md');
  for (const line of page.split('\n')) if (line && !line.startsWith('{%')) found.add(line.replace(/^# /, ''));
  assert.equal(putPage(putPage(page, nl).text, back).text, page);
  assert.deepEqual([...found].filter((t) => !nl.has(t) && !same.has(t)), []);
  assert.deepEqual([...nl.keys()].filter((t) => !found.has(t)), []);
  for (const [en, there] of nl) assert.deepEqual((there.match(/\$\{\w+\}|\]\([^)]*\)|`[^`]*`|\*\*[^*]*\*\*/g) || []).sort(), (en.match(/\$\{\w+\}|\]\([^)]*\)|`[^`]*`|\*\*[^*]*\*\*/g) || []).sort(), en);
});
