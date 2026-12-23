// "Change a word": only what a visitor reads changes, and only the places that were chosen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { changePage, changeWords, placesIn, placesInWords, wrongIn } from '../core/replace.js';
import { compilePage } from '../../scripts/lib/compile-docs.mjs';
import { parsePage } from '../core/gitbook/parse.js';
import { SITE_FILES } from '../core/sitePages.js';

const all = (raw, q) => changePage(raw, q, new Set(placesIn(raw, q).map((p) => p.key)));

const PAGE = `---
description: What a ward needs
icon: ward
---

# The ward

A ward, a **ward** and its [ward](../ward/README.md "ward"). See <https://ward.example/ward> or ward@ward.example.

## Ward rules {#ward}

{% hint style="info" %}
WARD ward's \`ward\` wards forward
{% endhint %}

<figure><img src="../.gitbook/assets/ward.png" alt="A ward"><figcaption><p>The ward</p></figcaption></figure>

{% content-ref url="ward.md" %}
[ward.md](ward.md)
{% endcontent-ref %}

\`\`\`
ward
\`\`\`
`;

test('addresses, files, code and the header’s own words stay', () => {
  const next = all(PAGE, { find: 'ward', to: 'unit' });
  assert.equal(
    next,
    PAGE.replace('What a ward', 'What a unit')
      .replace('# The ward', '# The unit')
      .replace('A ward, a **ward** and its [ward]', 'A unit, a **unit** and its [unit]')
      .replace('## Ward rules', '## Unit rules')
      .replace("WARD ward's", "UNIT unit's")
      .replace('alt="A ward"', 'alt="A unit"')
      .replace('<p>The ward</p>', '<p>The unit</p>')
  );
});

test('each place says where it is, and one without its tick stays', () => {
  const q = { find: 'ward', to: 'unit' };
  const places = placesIn(PAGE, q);
  assert.deepEqual(places.slice(0, 5).map((p) => p.where), ['description', 'title', 'text', 'text', 'text']);
  assert.equal(places.filter((p) => p.where === 'heading').length, 1);
  assert.deepEqual([places[2].before, places[2].was, places[2].now, places[2].after.slice(0, 7)], ['A ', 'ward', 'unit', ', a war']);
  assert.match(changePage(PAGE, q, new Set([places[3].key])), /A ward, a \*\*unit\*\* and its \[ward\]/);
  assert.equal(changePage(PAGE, q, new Set()), PAGE);
});

test('whole words, unless asked; capitals follow, or count when typed', () => {
  const raw = 'Providers and a provider.\nHealthcare\nprovider, Provider\n';
  assert.equal(all(raw, { find: 'provider', to: 'assistant' }), 'Providers and a assistant.\nHealthcare\nassistant, Assistant\n');
  assert.equal(all(raw, { find: 'provider', to: 'assistant', inside: true }), 'Assistants and a assistant.\nHealthcare\nassistant, Assistant\n');
  assert.equal(all(raw, { find: 'healthcare provider', to: 'nurse' }), 'Providers and a provider.\nNurse, Provider\n', 'across the end of a line');
  assert.equal(all(raw, { find: 'Provider', to: 'nurse' }), 'Providers and a provider.\nHealthcare\nprovider, nurse\n');
  assert.deepEqual(placesIn(raw, { find: 'provider', to: 'assistant' }).map((p) => p.article), ['a', undefined, undefined]);
  assert.equal(all('A video review and a video.', { find: 'video', to: 'video review' }), 'A video review and a video review.', 'not twice');
});

test('what would change more than words is refused', () => {
  for (const bad of ['**ward**', '[ward]', 'a <b>', 'https://x.example', 'say "ward"']) assert.ok(wrongIn(bad), bad);
  for (const good of ['ward', 'Women’s ward (old)', 'step-by-step', 'afdeling Neonatologie']) assert.equal(wrongIn(good), null, good);
});

test('over the whole toolbox: the words change, and nothing else does', () => {
  const root = new URL('../../../docs-content/', import.meta.url);
  const files = readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.md') && f !== 'SUMMARY.md');
  const WORDS = new Set(['value', 'title', 'alt', 'caption', 'label', 'summary', 'body', 'id', 'description', 'name']);
  const bones = (raw, rel) =>
    JSON.stringify(compilePage(raw, rel, { assetMap: new Map(), pageSlugs: new Set(), usedAssets: new Set(), assetUrl: (n) => n }).ast, (k, v) => (WORDS.has(k) && typeof v === 'string' ? 0 : k === 'position' ? undefined : v));
  for (const [find, to] of [['video', 'film'], ['e', 'a'], ['in', 'at']]) {
    for (const rel of files) {
      const raw = readFileSync(new URL(rel, root), 'utf8');
      const q = { find, to, inside: true };
      const next = all(raw, q);
      if (next === raw) continue;
      assert.equal(bones(next, rel), bones(raw, rel), `${rel}: ${find}`);
      assert.deepEqual(placesIn(next, q), [], rel);
      assert.equal(!!parsePage(next).title, !!parsePage(raw).title, rel);
    }
  }
});

test('the site’s own words: texts change, names and addresses don’t', () => {
  const src = `export const TITLE = 'The ward';\nexport const list = [{ id: 'ward', title: 'Our ward', href: '/ward', text: 'The ward' }, { id: 'b', text: 'The ward' }];\nexport const other = 'ward';\n`;
  const q = { find: 'ward', to: 'unit' };
  const places = placesInWords(src, ['TITLE', 'list'], q);
  assert.deepEqual(places.map((p) => p.times), [3, 1]);
  assert.equal(
    changeWords(src, ['TITLE', 'list'], q, new Set(places.map((p) => p.key))),
    `export const TITLE = 'The unit';\nexport const list = [{ id: 'ward', title: 'Our unit', href: '/ward', text: 'The unit' }, { id: 'b', text: 'The unit' }];\nexport const other = 'ward';\n`
  );
  for (const [path, { names }] of Object.entries(SITE_FILES)) {
    const file = new URL(`../../../${path}`, import.meta.url);
    const text = readFileSync(file, 'utf8');
    const e = { find: 'the', to: 'that' };
    const next = changeWords(text, names, e, new Set(placesInWords(text, names, e).map((p) => p.key)));
    assert.deepEqual(placesInWords(next, names, e), [], path);
  }
});
