// The sentences the site brings itself, in the languages it can be in
// (shared/say.js): none forgotten, none left over, nothing lost on the way.
//
//   node --test studio/test/languages.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { said } from './support/said.mjs';
import { LANG, fillIn, say } from '../../shared/say.js';
import { SITE_PAGES } from '../../site.pages.js';

const WEBSITE = fileURLToPath(new URL('../../', import.meta.url));
const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const CODE = said(WEBSITE);
const LANGUAGES = Object.fromEntries(
  await Promise.all(readdirSync(`${WEBSITE}shared/languages`).filter((f) => f.endsWith('.js')).map(async (f) => [f.slice(0, -3), Object.values(await import(`../../shared/languages/${f}`))[0]])),
);

/** What is handed to say() as a value, so the code can't be asked for it. */
const HANDED = [
  ...['an exact date', 'a long number', 'an e-mail address', 'Published', 'Licence', 'Keywords', 'Your e-mail address', 'Only so we can write back to you. It never appears on the site.'],
  ...[...read('studio/server/contributions.js').matchAll(/json\(\d+, \{ message: '([^']+)'/g)].map((m) => m[1]).filter((m) => m !== 'POST only.'),
];

/** {n}, <a> and the like, sorted. */
const slots = (t) => (t.match(/\{\w+\}|<\/?\w+>/g) || []).sort();

test('every sentence of the site has its translation, with the same things to fill in', () => {
  assert.ok(CODE.length > 150, 'the sentences are found');
  for (const [lang, words] of Object.entries(LANGUAGES)) {
    const missing = [...CODE.filter((s) => !(s.text in words)).map((s) => `${s.file}: ${s.text}`), ...HANDED.filter((t) => !(t in words))];
    assert.deepEqual(missing, [], `not in shared/languages/${lang}.js:\n  ${missing.join('\n  ')}`);
    for (const [text, there] of Object.entries(words)) {
      assert.ok(there.trim(), text);
      // A word filled in twice may be needed once: "the {remark}" can be "it".
      assert.deepEqual([...new Set(slots(there))], [...new Set(slots(text))], `${lang}: ${text}`);
    }
  }
});

test('a sentence is filled in; one nobody translated stays as it is', () => {
  assert.equal(fillIn('{n} of {total}, {odd}', { n: 0, total: 'a {n}' }), '0 of a {n}, {odd}');
  assert.equal(say('Nobody wrote this down'), 'Nobody wrote this down');
  assert.equal(say('Search the toolbox'), LANG === 'en' ? 'Search the toolbox' : LANGUAGES[LANG]?.['Search the toolbox'] || 'Search the toolbox');
});

test('the languages an admin can choose are the ones there are', () => {
  const field = SITE_PAGES.flatMap((p) => p.edit?.blocks || []).flatMap((b) => b.fields || []).find((f) => f.at === 'SITE_LANG');
  if (field) assert.deepEqual(Object.keys(field.options).sort(), ['en', ...Object.keys(LANGUAGES)].sort());
  assert.match(LANG, /^[a-z]{2}(-[A-Z]{2})?$/);
});
